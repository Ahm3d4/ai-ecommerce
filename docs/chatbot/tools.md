# Agent Tools & Semantic Search (RAG)

## Tool Execution Architecture

Located in [`agent/tools.py`](file:///d:/ai-ecommerce-platform/agent/tools.py) and [`agent/nodes.py`](file:///d:/ai-ecommerce-platform/agent/nodes.py).

Tools are registered using LangChain's `@tool` decorator, which generates JSON Schema definitions describing tool names, docstrings, and parameter types for Google Gemini's function calling interface.

```
┌────────────────────────────────────────────────────────────────────────┐
│                              tools_node                                │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Inspects last_message.tool_calls
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    Parameter Injection via Signature                   │
│   - if "user_token" in signature: tool_args["user_token"] = user_id    │
│   - if "cart" in signature:       tool_args["cart"] = current_cart     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Invokes tool_fn(tool_args)
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       Tool Execution & Side-Effects                    │
│   1. Produces ToolMessage(content=..., tool_call_id=...) for LLM       │
│   2. Appends UI Directive to state["actions"] for Frontend             │
└────────────────────────────────────────────────────────────────────────┘
```

### Automatic Parameter Injection
To maintain strict security and client isolation, the LLM is **never** entrusted to supply customer tokens or cart payloads in tool arguments.

In `nodes.py` (`tools_node`):
```python
sig = inspect.signature(tool_fn.func if hasattr(tool_fn, "func") else tool_fn)
if "user_token" in sig.parameters and not tool_args.get("user_token"):
    tool_args["user_token"] = user_token
if "cart" in sig.parameters and not tool_args.get("cart"):
    tool_args["cart"] = current_cart
```
This guarantees that tools requiring authentication always execute with the genuine Bearer token extracted from the HTTP `Authorization` header.

---

## Complete Tool Specification

### 1. `search_catalog`
- **Purpose**: Discovers products across categories, keywords, and price limits using hybrid semantic search.
- **Signature**:
  ```python
  def search_catalog(
      keyword: Optional[str] = None,
      category: Optional[str] = None,
      max_price: Optional[float] = None
  ) -> str
  ```
- **Backend Call**: Calls `semantic_search_products` in `tools.py` -> `GET /api/products`.
- **Frontend Action**: Appends `{"type": "product_results", "products": [...]}`.
- **Output Format**: Markdown list containing Product ID, Title, Formatted Price, Stock Status, and Category.

---

### 2. `get_product_details`
- **Purpose**: Fetches deep specifications, manufacturer details, and exact inventory stock.
- **Signature**:
  ```python
  def get_product_details(product_id: int) -> str
  ```
- **Backend Call**: `GET /api/products/{id}`.
- **Error Handling**: Returns `"Product ID {id} not found."` if backend returns 404.

---

### 3. `get_product_reviews`
- **Purpose**: Summarizes real customer reviews and sentiment for a product.
- **Signature**:
  ```python
  def get_product_reviews(product_id: int) -> str
  ```
- **Backend Call**: `GET /api/reviews/product/{id}`.
- **Data Processing**: Computes average rating across reviews, count of verified purchases, and excerpts of positive and critical customer feedback.

---

### 4. `compare_products`
- **Purpose**: Evaluates two or more products side-by-side.
- **Signature**:
  ```python
  def compare_products(product_ids: list[int]) -> str
  ```
- **Backend Call**: `GET /api/products/{id}` for each ID in list.
- **Frontend Action**: Appends `{"type": "product_results", "products": matched_products}`.
- **Output Format**: Structured Markdown comparison table detailing Price, Category, In-Stock status, and Core Specifications.

---

### 5. `get_store_policy`
- **Purpose**: Answers customer questions regarding returns, shipping, warranties, and payments from an embedded knowledge base.
- **Signature**:
  ```python
  def get_store_policy(topic: str) -> str
  ```
- **Supported Topics**:
  - `returns`: 30-day return window, original condition, free prepaid return labels.
  - `shipping`: Free standard shipping over $50 (3-5 business days), Express (1-2 days).
  - `payment`: Credit/Debit cards, in-app digital wallet, PayPal, Apple Pay, Google Pay.
  - `warranty`: 1-year standard manufacturer warranty on all electronics, optional 2-year extended warranty.
  - `support`: 24/7 AI assistance, human escalation via live chat tickets.

---

### 6. `check_wallet_balance`
- **Purpose**: Checks the customer's available in-app digital wallet balance.
- **Signature**:
  ```python
  def check_wallet_balance(user_token: Optional[str] = None) -> str
  ```
- **Backend Call**: `GET /api/wallet` with `Authorization: Bearer {user_token}`.
- **Auth Guard**: Returns `"Authentication required: Please log in to view your wallet balance."` if token is absent.

---

### 7. `get_order_history`
- **Purpose**: Retrieves past customer orders with delivery tracking statuses.
- **Signature**:
  ```python
  def get_order_history(user_token: Optional[str] = None) -> str
  ```
- **Backend Call**: `GET /api/orders/my-orders` with `Authorization: Bearer {user_token}`.
- **Data Returned**: Order ID, placement timestamp, order total, payment method, delivery status, and line items.

---

### 8. `add_to_cart`
- **Purpose**: Adds a specified quantity of a product to the customer's cart.
- **Signature**:
  ```python
  def add_to_cart(product_id: int, quantity: int = 1) -> str
  ```
- **Backend Validation**: `GET /api/products/{id}` to verify `stockQuantity >= quantity`.
- **Frontend Action**: Appends:
  ```json
  {
    "type": "add_to_cart",
    "product": { ... },
    "quantity": 1
  }
  ```
  Consuming React context (`useCart().addToCart`) immediately updates local client state.

---

### 9. `prepare_checkout`
- **Purpose**: Phase 1 of the 2-step checkout safety protocol. Validates stock and wallet funds, calculating the exact total.
- **Signature**:
  ```python
  def prepare_checkout(
      user_token: Optional[str] = None,
      cart: Optional[list[dict]] = None
  ) -> str
  ```
- **Backend Validation**:
  - Verifies cart is non-empty.
  - Queries `GET /api/products/{id}` for each cart item to confirm inventory.
  - Queries `GET /api/wallet` to verify wallet balance covers total.
- **Frontend Action**: Appends:
  ```json
  {
    "type": "checkout_confirmation",
    "total": 129.98
  }
  ```
- **Protocol Mandate**: Prompts the user explicitly to confirm before proceeding.

---

### 10. `complete_checkout`
- **Purpose**: Phase 2 of the 2-step checkout safety protocol. Finalizes and places the order.
- **Signature**:
  ```python
  def complete_checkout(
      user_token: Optional[str] = None,
      cart: Optional[list[dict]] = None
  ) -> str
  ```
- **Backend Call**: `POST /api/orders` with line items, shipping address, and payment method.
- **Frontend Action**: Appends `{"type": "checkout"}`, which triggers `clearCart()` in the React UI.
- **Confirmation Code**: Returns an authoritative order tracking number matching `#NXG-[A-F0-9]{6}`.

---

### 11. `escalate_to_human_support`
- **Purpose**: Transfers the customer session to live human support.
- **Signature**:
  ```python
  def escalate_to_human_support(
      user_token: Optional[str] = None,
      issue_summary: str = "Customer requested assistance"
  ) -> str
  ```
- **Frontend Action**: Appends:
  ```json
  {
    "type": "human_handoff",
    "reason": "Customer requested assistance",
    "redirect_url": "/chat"
  }
  ```

---

## Hybrid Sparse Vector RAG Algorithm

Traditional SQL keyword matching (`LIKE '%keyboard%'`) fails when customers use natural language concepts like *"quiet typing gear for flights"* or *"racing setup"*. The agent embeds a lightweight, dependency-free sparse vector search engine directly in `tools.py`.

### 1. Vector Feature Generation (`_compute_text_embedding`)

Given an input string, text is lowercased and tokenized into alphanumeric words:

```python
tokens = re.findall(r"[a-z0-9]+", (text or "").lower())
vec: Counter[str] = Counter()
for tok in tokens:
    vec[f"w:{tok}"] += 2.0                 # Word token feature
    if len(tok) >= 4:
        vec[f"stem:{tok[:4]}"] += 1.0     # 4-character prefix stem
    for i in range(len(tok) - 2):
        vec[f"g:{tok[i:i+3]}"] += 0.35    # Character 3-gram feature
```

### 2. Semantic Concept Expansion (`_SEMANTIC_CONCEPTS`)
When `expand_concepts=True`, domain-specific keywords expand the sparse vector query with related terminology:

```python
_SEMANTIC_CONCEPTS = {
    "flight": ["noise", "canceling", "wireless", "headphones", "audio", "travel", "battery"],
    "gaming": ["rgb", "mechanical", "keyboard", "mouse", "monitor", "headset", "low", "latency"],
    "typing": ["mechanical", "keyboard", "switches", "tactile", "ergonomic", "wrist"],
    "streaming": ["microphone", "webcam", "camera", "lighting", "audio", "podcast"],
    "handheld": ["steam deck", "rog ally", "switch", "portable", "gaming"]
}
```

### 3. Cosine Similarity Math (`_cosine_similarity`)
For two sparse vectors $A$ and $B$:

$$\text{Cosine Similarity}(A, B) = \frac{A \cdot B}{\|A\|_2 \|B\|_2} = \frac{\sum_{k \in A \cap B} A[k] \cdot B[k]}{\sqrt{\sum_i A[i]^2} \sqrt{\sum_j B[j]^2}}$$

```python
def _cosine_similarity(vec_a: Counter[str], vec_b: Counter[str]) -> float:
    if not vec_a or not vec_b:
        return 0.0
    common = set(vec_a.keys()) & set(vec_b.keys())
    dot = sum(vec_a[k] * vec_b[k] for k in common)
    norm_a = math.sqrt(sum(v * v for v in vec_a.values()))
    norm_b = math.sqrt(sum(v * v for v in vec_b.values()))
    return dot / (norm_a * norm_b) if norm_a and norm_b else 0.0
```

### 4. Hybrid Scoring & Ranking Formula
For each catalog item, the composite relevance score $S$ is calculated as:

$$S = 1.0 \times \text{ExactTitleMatch} + 0.45 \times \text{PartialTitleMatch} + 0.35 \times \text{Sim}(Q, \text{Title}) + 0.20 \times \text{Sim}(Q, \text{Desc}) + 0.25 \times \text{CategoryMatch}$$

Items are filtered by `max_price` and stock availability, sorted in descending order of $S$, and truncated to the requested `limit` (default: 5).

