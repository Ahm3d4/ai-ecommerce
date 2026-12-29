# AI Shopping Assistant — Technical Developer Guide

## System Overview

The **NextGen E-Commerce AI Shopping Assistant** is a production-grade conversational AI agent engineered with **LangGraph**, **Google Gemini**, and **FastAPI**. It integrates into the ASP.NET Core backend catalog and the React 19 frontend through a ReAct (Reasoning + Acting) loop, Server-Sent Events (SSE) token streaming, thread-level checkpoint memory, and semantic sparse vector search (RAG).

```
┌────────────────────────────────────────────────────────────────────────┐
│                        React 19 Frontend (SPA)                         │
│   AgentDrawer.tsx ──[fetch POST /chat/stream (SSE)]──► User Message    │
│   useCart Hook   ◄──[Action Dispatch (add_to_cart)]── Agent Action     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTP / SSE (Port 8000)
┌───────────────────────────────────▼────────────────────────────────────┐
│                       FastAPI Gateway (main.py)                        │
│   - Sliding-Window IP Rate Limiter (30 req/min)                        │
│   - Metrics & Correlation Middleware (X-Correlation-ID)                │
│   - Async Worker Pool Dispatch (asyncio.to_thread)                     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│                    LangGraph Workflow Engine (graph.py)                │
│                                                                        │
│       START ──► [ assistant_node ] ◄────┐                             │
│                       │                 │                              │
│             has tool_calls?             │                              │
│                 /          \            │                              │
│               YES           NO          │                              │
│                ▼             ▼          │                              │
│          [ tools_node ]    [ END ]      │                              │
│                │                        │                              │
│                └────────────────────────┘                              │
│                                                                        │
│   MemorySaver (Checkpointer): thread_id = session_id                   │
└──────────────────┬─────────────────────────────────┬───────────────────┘
                   │ Tool Execution                  │ LLM Invocation
┌──────────────────▼───────────────┐  ┌──────────────▼───────────────────┐
│   ASP.NET Core REST API (:5047)  │  │      Google Gemini API           │
│   - /api/products                │  │   - Primary: gemini-3.5-flash-lite│
│   - /api/orders                  │  │   - Circuit Breaker & Fallback    │
│   - /api/wallet                  │  │   - Tools Binding (bind_tools)    │
│   - /api/reviews                 │  └──────────────────────────────────┘
└──────────────────────────────────┘
```

---

## Technical Specifications

| Component | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Agent Framework** | LangGraph | `>=0.2.0` | Cyclical graph workflow, conditional routing, state management |
| **LLM Provider** | LangChain Google GenAI | `>=2.0.0` | `ChatGoogleGenerativeAI` model client |
| **Primary Model** | Gemini 3.5 Flash Lite | `gemini-3.5-flash-lite` | Ultra-low latency tool calling and conversational responses |
| **Fallback Models** | Gemini 2.5 Flash, 3.1 Lite | `gemini-2.5-flash` | Automatic failover upon 3 consecutive failures |
| **Web Server** | FastAPI + Uvicorn | `>=0.115.0` | Asynchronous REST and SSE streaming gateway |
| **HTTP Client** | HTTPX | `>=0.27.0` | Synchronous pooled HTTP client for backend tool interactions |
| **Memory Checkpoint** | `MemorySaver` | Built-in | In-memory conversation persistence indexed by `thread_id` |
| **Telemetry** | Prometheus plain text | `/metrics` | Request counts, error counters, and latency sums |
| **Search Engine** | Hybrid Sparse Vector RAG | Internal | Word/stem/3-gram n-gram vector matching with concept expansion |

---

## Repository Structure

```
d:/ai-ecommerce-platform/
├── agent/
│   ├── main.py              # FastAPI server, SSE streaming, rate limiting, metrics
│   ├── graph.py             # LangGraph workflow compilation with MemorySaver checkpointer
│   ├── nodes.py             # ReAct loop nodes (assistant_node, tools_node, should_continue)
│   ├── state.py             # TypedDict AgentState definition with add_messages reducer
│   ├── tools.py             # 11 LangChain tools, HTTP backend calls, sparse vector RAG
│   └── requirements.txt     # Python dependencies
├── docs/
│   ├── CHATBOT_AGENT.md     # Primary documentation index
│   └── chatbot/             # Developer documentation suite
│       ├── README.md        # This file (Overview & Topology)
│       ├── architecture.md  # Detailed state graph, memory, and resilience
│       ├── conversation-flow.md # Decision trees & state transitions
│       ├── tools.md         # Comprehensive tool catalog & RAG internals
│       ├── api-reference.md # HTTP & SSE contract documentation
│       ├── frontend-integration.md # React 19 consumer guide & event handling
│       ├── examples.md      # Test payloads, behavior contracts, & curl recipes
│       └── troubleshooting.md # Diagnostics, error codes, and operational recovery
└── frontend/
    └── src/components/
        └── AgentDrawer.tsx  # React drawer component consuming /chat/stream
```

---

## Documentation Navigation

1. **[Architecture Deep-Dive](./architecture.md)** — State graph definition, circuit breaker pattern, and checkpointer persistence.
2. **[Conversation Flow & Decision Trees](./conversation-flow.md)** — Multi-turn context handling, 2-step checkout safety protocol, and human handoff.
3. **[Tools & Semantic Search (RAG)](./tools.md)** — Function signatures, client token injection, and sparse vector embedding math.
4. **[HTTP API & SSE Reference](./api-reference.md)** — Request/Response JSON schemas, Server-Sent Events contract, and Prometheus metrics.
5. **[Frontend Integration Guide](./frontend-integration.md)** — React 19 ReadableStream parser, action dispatchers, and cart synchronization.
6. **[Examples & Behavior Contracts](./examples.md)** — Developer testing recipes, curl commands, and end-to-end trace walkthroughs.
7. **[Troubleshooting & Operations](./troubleshooting.md)** — Error codes, rate limit recovery, and connectivity validation.

