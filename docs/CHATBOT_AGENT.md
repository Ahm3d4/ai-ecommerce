# Chatbot Agent Developer Hub

Welcome to the technical developer documentation for the **NextGen E-Commerce AI Shopping Assistant**. This agent powers conversational product discovery, real-time specifications, side-by-side product comparisons, automated cart actions, two-step checkout validation, and customer support handoff.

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
│   - Prometheus Telemetry (/metrics) & X-Correlation-ID tracing         │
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
└──────────────────┘
```

---

## Technical Documentation Modules

The detailed documentation is modularized into specialized developer specifications:

1. **[System Overview & Topology](./chatbot/README.md)** — Architectural overview, stack versions, and system components.
2. **[Architecture & Engine Internals](./chatbot/architecture.md)** — LangGraph state graph, `AgentState` schema, `MemorySaver` thread isolation, circuit breaker pattern, and async offloading.
3. **[Conversation Flow & Decision Logic](./chatbot/conversation-flow.md)** — ReAct execution sequence diagrams, intent routing, the 2-step safe checkout protocol, and pronoun resolution.
4. **[Tools & Semantic Search (RAG)](./chatbot/tools.md)** — Detailed specification of all 11 tools, signature injection, and sparse vector embedding math (`Counter[str]`).
5. **[HTTP & SSE API Reference](./chatbot/api-reference.md)** — OpenAPI schemas for `/chat` and `/chat/stream`, Server-Sent Events frame protocol, headers, rate limiting, and Prometheus `/metrics`.
6. **[Frontend Integration Guide](./chatbot/frontend-integration.md)** — React 19 `AgentDrawer.tsx` implementation, `ReadableStream` decoder, reactive action dispatching, and `AbortController` cancellation.
7. **[Test Scenarios & Contracts](./chatbot/examples.md)** — cURL recipes, Python test scripts, TypeScript examples, and behavior contracts.
8. **[Troubleshooting & Diagnostics](./chatbot/troubleshooting.md)** — Error codes (400, 429, 500, 503), circuit breaker diagnostics, CORS whitelisting, and Nginx SSE buffering.

---

## Source Code Reference

| File | Purpose | Key Symbols / Classes |
| :--- | :--- | :--- |
| [`frontend/src/components/AgentDrawer.tsx`](file:///d:/ai-ecommerce-platform/frontend/src/components/AgentDrawer.tsx) | React UI chat drawer | `AgentDrawer`, `sendMessage`, `stopThinking`, `resetConversation` |
| [`frontend/src/config.ts`](file:///d:/ai-ecommerce-platform/frontend/src/config.ts) | Client configuration | `ASSISTANT_BASE_URL` (`http://localhost:8000`) |
| [`agent/main.py`](file:///d:/ai-ecommerce-platform/agent/main.py) | FastAPI server & SSE gateway | `server`, `chat_endpoint`, `chat_stream_endpoint`, `_check_rate_limit` |
| [`agent/graph.py`](file:///d:/ai-ecommerce-platform/agent/graph.py) | LangGraph workflow compilation | `workflow`, `app`, `memory = MemorySaver()` |
| [`agent/nodes.py`](file:///d:/ai-ecommerce-platform/agent/nodes.py) | ReAct loop nodes & resilience | `assistant_node`, `tools_node`, `should_continue`, `invoke_llm_with_resilience` |
| [`agent/state.py`](file:///d:/ai-ecommerce-platform/agent/state.py) | Shared conversational state | `AgentState(TypedDict)`, `add_messages` |
| [`agent/tools.py`](file:///d:/ai-ecommerce-platform/agent/tools.py) | 11 backend tools & sparse RAG | `ALL_TOOLS`, `semantic_search_products`, `prepare_checkout`, `complete_checkout` |

---

## Quickstart for Developers

### 1. Environment Setup
Create `agent/.env` with your Google Gemini API key:
```bash
GOOGLE_API_KEY="AIzaSyYourGeminiApiKeyHere"
GEMINI_PRIMARY_MODEL="gemini-3.5-flash-lite"
GEMINI_FALLBACK_MODELS="gemini-2.5-flash,gemini-3.1-flash-lite-preview"
BACKEND_API_URL="http://localhost:5047/api"
RATE_LIMIT_PER_MINUTE="30"
CORS_ALLOWED_ORIGINS="http://localhost,http://localhost:80,http://localhost:5173,http://localhost:3000"

# Optional: LangSmith Observability & Tracing
LANGSMITH_TRACING="true"
LANGSMITH_API_KEY="lsv2_pt_YourLangSmithApiKeyHere"
LANGSMITH_PROJECT="nextgen-ecommerce-agent"
LANGSMITH_ENDPOINT="https://api.smith.langchain.com"
```

### 2. Install Dependencies
```bash
cd d:/ai-ecommerce-platform/agent
pip install -r requirements.txt
```

### 3. Run the Assistant Server
```bash
uvicorn main:server --host 0.0.0.0 --port 8000 --reload
```

### 4. Verify Health & Metrics
```bash
curl http://localhost:8000/health
curl http://localhost:8000/metrics
```

---

## LangSmith Observability & Tracing

The AI Shopping Assistant includes native [LangSmith](https://smith.langchain.com) observability integration for end-to-end tracing, latency profiling, and tool invocation monitoring:

1. **Automatic Graph Tracing**:
   - Every conversational turn executed via `/chat` or `/chat/stream` is automatically traced in LangSmith when `LANGSMITH_API_KEY` is configured.
   - Traces are tagged with `ecommerce-assistant`, `react-agent`, and the endpoint identifier (`chat-endpoint` or `chat-stream`).
   - Run names follow human-readable identifiers such as `ChatSession_<session_id>` or `ChatStreamSession_<session_id>`.

2. **Session Metadata**:
   - Traces capture metadata including `session_id`, `client_ip`, `cart_items_count`, and user authentication status (`authenticated: true/false`).

3. **Granular Component Tracing (`@traceable`)**:
   - `invoke_llm_with_resilience` in [`agent/nodes.py`](file:///d:/ai-ecommerce-platform/agent/nodes.py): Traces LLM inference latency, primary model attempts, and automatic fallbacks across Gemini models.
   - `semantic_search_products` in [`agent/tools.py`](file:///d:/ai-ecommerce-platform/agent/tools.py): Traces hybrid keyword/concept TF-IDF scoring and catalog retrieval timings.

4. **Health Check Verification**:
   - Inspect `curl http://localhost:8000/health` to verify LangSmith status:
     ```json
     {
       "status": "ok",
       "service": "ecommerce-ai-agent",
       "version": "2.1.0",
       "langsmith": {
         "enabled": true,
         "project": "nextgen-ecommerce-agent",
         "endpoint": "https://api.smith.langchain.com",
         "has_api_key": true
       }
     }
     ```

