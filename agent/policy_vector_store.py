"""
NextGen E-Commerce Policy Vector Store & RAG Retrieval Engine
=============================================================
This module provides a production-grade, persistent vector database for the store's
official customer policies (returns, warranties, shipping, wallets, price match, etc.).

Architecture:
1. Policy Document Parser & Section Chunking:
   Splits Markdown policy files into semantically coherent policy chunks with headers and metadata.
2. Dense Embedding Generation:
   Uses Google Generative AI Embeddings (`models/gemini-embedding-001`, 3072 dims) with
   automatic fallback to a local semantic vectorizer if offline.
3. Persistent Vector Storage:
   Saves chunk metadata and vector embeddings to disk (`agent/data/vector_store/`) for
   sub-millisecond startup and offline retrieval.
4. Top-K Cosine Similarity Retrieval (RAG):
   Retrieves the most relevant policy clauses, citing exact section titles, source files,
   and similarity confidence scores.
"""

import json
import logging
import math
import os
import re
from collections import Counter
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Optional

import numpy as np

logger = logging.getLogger("policy_vector_store")

# Directories
CURRENT_DIR = Path(__file__).resolve().parent
POLICIES_DIR = CURRENT_DIR / "data" / "policies"
VECTOR_STORE_DIR = CURRENT_DIR / "data" / "vector_store"
CHUNKS_FILE = VECTOR_STORE_DIR / "policy_chunks.json"
EMBEDDINGS_FILE = VECTOR_STORE_DIR / "policy_embeddings.npy"

# Embedding model identifier supported by Google GenAI API
GEMINI_EMBEDDING_MODEL = "models/gemini-embedding-001"


@dataclass
class PolicyChunk:
    chunk_id: str
    policy_name: str
    section_title: str
    file_name: str
    content: str
    keywords: list[str]
    similarity_score: float = 0.0


def _get_api_key() -> Optional[str]:
    """Retrieve Google API key from environment or local .env file."""
    api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
    if api_key:
        return api_key

    env_path = CURRENT_DIR / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() in ("GOOGLE_API_KEY", "GEMINI_API_KEY"):
                val = v.strip().strip('"').strip("'")
                if val:
                    os.environ[k.strip()] = val
                    return val
    return None


class LocalSemanticVectorizer:
    """Fallback semantic vectorizer using expanded concept vocabulary and n-grams.
    
    Ensures policy RAG search continues working even during external network interruptions
    or API quota limits.
    """

    CONCEPT_VOCAB: dict[str, list[str]] = {
        "return": ["refund", "exchange", "money", "back", "doa", "defective", "window", "damaged"],
        "refund": ["return", "wallet", "credit", "reimbursement", "card", "reversal"],
        "shipping": ["delivery", "transit", "carrier", "overnight", "express", "ground", "fedex", "ups", "tracking"],
        "delivery": ["shipping", "transit", "signature", "arrival", "courier", "porch", "address"],
        "warranty": ["guarantee", "rma", "repair", "replacement", "defect", "authentic", "genuine", "manufacturer"],
        "wallet": ["balance", "funds", "topup", "cashback", "checkout", "deposit", "payment", "capital"],
        "payment": ["wallet", "credit", "debit", "visa", "mastercard", "amex", "checkout", "insufficient"],
        "cancel": ["cancellation", "abort", "modify", "address", "change", "dispatch", "processing"],
        "price": ["match", "competitor", "microcenter", "bestbuy", "newegg", "amazon", "bundle", "discount"],
        "support": ["human", "agent", "chat", "escalation", "hours", "assistance", "dispute", "ticket"],
        "security": ["privacy", "encryption", "pci", "card", "tokenization", "protection", "gdpr", "ccpa"],
    }

    @classmethod
    def vectorize(cls, text: str) -> Counter[str]:
        tokens = re.findall(r"[a-z0-9]+", (text or "").lower())
        vec: Counter[str] = Counter()
        for tok in tokens:
            vec[f"w:{tok}"] += 2.0
            if len(tok) >= 4:
                vec[f"stem:{tok[:4]}"] += 1.0
            for i in range(len(tok) - 2):
                vec[f"g:{tok[i:i+3]}"] += 0.35
            if tok in cls.CONCEPT_VOCAB:
                for related in cls.CONCEPT_VOCAB[tok]:
                    vec[f"w:{related}"] += 1.3
                    vec[f"stem:{related[:4]}"] += 0.6
        return vec

    @classmethod
    def similarity(cls, vec_a: Counter[str], vec_b: Counter[str]) -> float:
        if not vec_a or not vec_b:
            return 0.0
        common = set(vec_a.keys()) & set(vec_b.keys())
        dot = sum(vec_a[k] * vec_b[k] for k in common)
        norm_a = math.sqrt(sum(v * v for v in vec_a.values()))
        norm_b = math.sqrt(sum(v * v for v in vec_b.values()))
        if norm_a == 0.0 or norm_b == 0.0:
            return 0.0
        return dot / (norm_a * norm_b)


class PolicyVectorStore:
    """Vector database managing store policy documents, dense embeddings, and similarity search."""

    def __init__(self, auto_load: bool = True):
        self.chunks: list[PolicyChunk] = []
        self.embeddings: Optional[np.ndarray] = None  # Shape: (N, 3072)
        self.fallback_vectors: list[Counter[str]] = []
        self._embedding_client = None
        self._use_gemini_embeddings: bool = True

        if auto_load:
            self.load_or_build()

    def _init_gemini_client(self):
        """Initializes LangChain's Google GenAI Embeddings client."""
        if self._embedding_client is not None:
            return self._embedding_client

        api_key = _get_api_key()
        if not api_key:
            self._use_gemini_embeddings = False
            return None

        try:
            from langchain_google_genai import GoogleGenerativeAIEmbeddings
            self._embedding_client = GoogleGenerativeAIEmbeddings(
                model=GEMINI_EMBEDDING_MODEL,
                google_api_key=api_key,
            )
            self._use_gemini_embeddings = True
            return self._embedding_client
        except Exception as e:
            logger.warning(f"Could not initialize Google GenAI embeddings: {e}. Using fallback vectorizer.")
            self._use_gemini_embeddings = False
            return None

    def parse_markdown_policies(self) -> list[PolicyChunk]:
        """Parses all Markdown policy documents in `agent/data/policies/` into structured sections."""
        chunks: list[PolicyChunk] = []
        if not POLICIES_DIR.exists():
            POLICIES_DIR.mkdir(parents=True, exist_ok=True)
            return chunks

        md_files = sorted(POLICIES_DIR.glob("*.md"))
        for file_path in md_files:
            text = file_path.read_text(encoding="utf-8")
            lines = text.splitlines()

            policy_title = file_path.stem.replace("_", " ").title()
            for line in lines:
                if line.startswith("# "):
                    policy_title = line[2:].strip()
                    break

            # Split by markdown H2 (##)
            sections: list[tuple[str, list[str]]] = []
            current_heading = "Overview"
            current_lines: list[str] = []

            for line in lines:
                if line.startswith("## "):
                    if current_lines:
                        sections.append((current_heading, current_lines))
                    current_heading = line[3:].strip()
                    current_lines = []
                elif not line.startswith("# "):
                    current_lines.append(line)

            if current_lines:
                sections.append((current_heading, current_lines))

            # Build chunk objects
            for sec_idx, (heading, sec_lines) in enumerate(sections, 1):
                sec_text = "\n".join(sec_lines).strip()
                if not sec_text:
                    continue

                full_content = f"### {policy_title} - {heading}\n{sec_text}"
                keywords = re.findall(r"[a-zA-Z0-9]{3,}", f"{policy_title} {heading} {sec_text}".lower())

                chunk = PolicyChunk(
                    chunk_id=f"{file_path.stem}_sec_{sec_idx}",
                    policy_name=policy_title,
                    section_title=heading,
                    file_name=file_path.name,
                    content=full_content,
                    keywords=list(set(keywords)),
                )
                chunks.append(chunk)

        return chunks

    def build_and_save_index(self) -> int:
        """Parses policy files, computes dense embeddings, and writes vector database to disk."""
        chunks = self.parse_markdown_policies()
        if not chunks:
            logger.warning("No policy markdown documents found to index.")
            return 0

        VECTOR_STORE_DIR.mkdir(parents=True, exist_ok=True)
        client = self._init_gemini_client()

        dense_embeddings: list[list[float]] = []
        texts = [chunk.content for chunk in chunks]

        if client and self._use_gemini_embeddings:
            try:
                dense_embeddings = client.embed_documents(texts)
                logger.info(f"Generated {len(dense_embeddings)} dense embeddings via Gemini.")
            except Exception as err:
                logger.warning(f"Dense embedding API call failed: {err}. Falling back to local semantic vectors.")
                self._use_gemini_embeddings = False

        self.chunks = chunks
        if dense_embeddings:
            self.embeddings = np.array(dense_embeddings, dtype=np.float32)
            # Normalize embedding vectors for fast cosine similarity dot product
            norms = np.linalg.norm(self.embeddings, axis=1, keepdims=True)
            norms[norms == 0] = 1e-12
            self.embeddings = self.embeddings / norms
            np.save(EMBEDDINGS_FILE, self.embeddings)

        # Build fallback vectors
        self.fallback_vectors = [LocalSemanticVectorizer.vectorize(c.content) for c in chunks]

        # Save metadata JSON
        chunks_json = [asdict(c) for c in chunks]
        CHUNKS_FILE.write_text(json.dumps(chunks_json, indent=2, ensure_ascii=False), encoding="utf-8")

        return len(chunks)

    def load_or_build(self):
        """Loads cached vector store from disk or builds it if not present."""
        if CHUNKS_FILE.exists() and EMBEDDINGS_FILE.exists():
            try:
                raw_chunks = json.loads(CHUNKS_FILE.read_text(encoding="utf-8"))
                self.chunks = [PolicyChunk(**c) for c in raw_chunks]
                self.embeddings = np.load(EMBEDDINGS_FILE)
                self.fallback_vectors = [LocalSemanticVectorizer.vectorize(c.content) for c in self.chunks]
                self._init_gemini_client()
                return
            except Exception as e:
                logger.warning(f"Error loading cached vector store: {e}. Rebuilding index...")

        self.build_and_save_index()

    def embed_query(self, query: str) -> Optional[np.ndarray]:
        """Embeds a user query into the vector space."""
        client = self._init_gemini_client()
        if client and self._use_gemini_embeddings:
            try:
                vec = client.embed_query(query)
                arr = np.array(vec, dtype=np.float32)
                norm = np.linalg.norm(arr)
                if norm > 0:
                    arr = arr / norm
                return arr
            except Exception as e:
                logger.warning(f"Failed to embed query via API: {e}. Using local fallback.")
        return None

    def search(self, query: str, top_k: int = 3, min_score: float = 0.25) -> list[PolicyChunk]:
        """Performs vector similarity search (RAG) to find policy clauses relevant to the user query."""
        if not self.chunks:
            self.load_or_build()

        if not self.chunks:
            return []

        query_dense = self.embed_query(query)

        results: list[tuple[float, PolicyChunk]] = []

        if query_dense is not None and self.embeddings is not None and len(self.embeddings) == len(self.chunks):
            # Dense vector cosine similarity via matrix-vector multiplication
            scores = np.dot(self.embeddings, query_dense)
            for idx, score in enumerate(scores):
                chunk_copy = PolicyChunk(
                    chunk_id=self.chunks[idx].chunk_id,
                    policy_name=self.chunks[idx].policy_name,
                    section_title=self.chunks[idx].section_title,
                    file_name=self.chunks[idx].file_name,
                    content=self.chunks[idx].content,
                    keywords=self.chunks[idx].keywords,
                    similarity_score=float(score),
                )
                results.append((float(score), chunk_copy))
        else:
            # Fallback to local semantic similarity
            query_sparse = LocalSemanticVectorizer.vectorize(query)
            for idx, chunk in enumerate(self.chunks):
                chunk_sparse = self.fallback_vectors[idx] if idx < len(self.fallback_vectors) else LocalSemanticVectorizer.vectorize(chunk.content)
                score = LocalSemanticVectorizer.similarity(query_sparse, chunk_sparse)
                chunk_copy = PolicyChunk(
                    chunk_id=chunk.chunk_id,
                    policy_name=chunk.policy_name,
                    section_title=chunk.section_title,
                    file_name=chunk.file_name,
                    content=chunk.content,
                    keywords=chunk.keywords,
                    similarity_score=float(score),
                )
                results.append((float(score), chunk_copy))

        # Sort descending by similarity
        results.sort(key=lambda x: x[0], reverse=True)

        # Filter by threshold and take top_k
        filtered = [chunk for score, chunk in results[:top_k] if score >= min_score]
        if not filtered and results:
            # If nothing exceeded threshold, take top 1 for safety
            filtered = [results[0][1]]

        return filtered

    def retrieve_formatted_policy(self, query: str, top_k: int = 2) -> str:
        """Retrieves and formats policy knowledge into clean Markdown for direct LLM response generation."""
        matches = self.search(query, top_k=top_k)
        if not matches:
            return (
                "Official Store Policy Information:\n"
                "- 30-Day Hassle-Free Returns on eligible components.\n"
                "- Free Standard Ground Shipping on orders over $75 ($5 flat rate under $75).\n"
                "- 1-Year Comprehensive NextGen Direct Warranty on all hardware.\n"
                "- 1-Click Checkout and 1% Cashback with Store Wallet balance.\n"
                "- Live Human Support available Monday–Friday 9:00 AM – 6:00 PM EST."
            )

        output_parts: list[str] = [
            f"Official NextGen Store Policy Knowledge Base (Retrieved via RAG for: '{query}'):\n"
        ]

        for i, chunk in enumerate(matches, 1):
            output_parts.append(
                f"--- [Clause {i}: {chunk.policy_name} // {chunk.section_title}] (Relevance: {chunk.similarity_score:.2f}) ---\n"
                f"{chunk.content.strip()}\n"
            )

        output_parts.append(
            "\nKey Guidance for Assistant:\n"
            "- Accurately convey these terms to the customer with exact numbers and timeframes.\n"
            "- If they require escalation or a manual return/RMA, remind them you can transfer them to Live Support."
        )

        return "\n".join(output_parts)


# Global singleton instance for high-throughput reuse
_GLOBAL_POLICY_STORE: Optional[PolicyVectorStore] = None


def get_policy_vector_store() -> PolicyVectorStore:
    """Returns the initialized singleton PolicyVectorStore."""
    global _GLOBAL_POLICY_STORE
    if _GLOBAL_POLICY_STORE is None:
        _GLOBAL_POLICY_STORE = PolicyVectorStore(auto_load=True)
    return _GLOBAL_POLICY_STORE


if __name__ == "__main__":
    # Test script for indexing and retrieval
    logging.basicConfig(level=logging.INFO)
    print("Building Policy Vector Store index...")
    store = PolicyVectorStore(auto_load=False)
    count = store.build_and_save_index()
    print(f"Indexed {count} policy chunks into vector database.")

    queries = [
        "Can I return an opened GPU?",
        "How much is overnight priority shipping?",
        "Do you match Micro Center prices?",
        "What happens if my wallet has insufficient funds?",
        "Is there a warranty if my motherboard stops working?",
    ]

    for q in queries:
        print(f"\n================ QUERY: {q} ================")
        result = store.retrieve_formatted_policy(q, top_k=1)
        print(result)

