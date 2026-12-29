# Chatbot Architecture & Workflow Engine

## Architectural Principles

The AI Assistant is built as a stateful, cyclical graph rather than a linear chain. It utilizes **LangGraph** to model the ReAct (Reasoning + Acting) loop as a directed graph with explicit state management, thread isolation, and error boundaries.

```mermaid
flowchart TD
    Start([START]) --> AssistantNode[assistant_node\nInvokes Gemini with Tools]
    AssistantNode --> ShouldContinueCheck{should_continue\nInspects tool_calls?}
    ShouldContinueCheck -- "tool_calls detected" --> ToolsNode[tools_node\nExecutes Tools & Extracts Actions]
    ToolsNode --> AssistantNode
    ShouldContinueCheck -- "No tool_calls (Text Reply)" --> End([END])

    subgraph MemoryLayer [State & Checkpoint Boundary]
        State[(AgentState\nmessages, user_id, cart, actions)]
        Saver[(MemorySaver\nthread_id = session_id)]
    end

    AssistantNode -. Reads/Writes .-> State
    ToolsNode -. Reads/Writes .-> State
    Saver -. Persists per turn .-> State
```

---

## 1. State Definition (`AgentState`)

Located in [`agent/state.py`](file:///d:/ai-ecommerce-platform/agent/state.py):

```python
from typing import Annotated, Sequence, Optional, Any
from typing_extensions import TypedDict
from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages

class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]
    user_id: Optional[str]
    cart: list[dict[str, Any]]
    actions: list[dict[str, Any]]
    action: Optional[dict[str, Any]]
```

### State Fields Breakdown:

- **`messages`**: Sequence of LangChain `BaseMessage` objects (`SystemMessage`, `HumanMessage`, `AIMessage`, `ToolMessage`). Decorated with `Annotated[..., add_messages]`, instructing LangGraph to use an append reducer rather than overwriting historical messages across turns.
- **`user_id`**: String containing the customer's authenticated JWT/Bearer token extracted from the incoming HTTP `Authorization` header. Injected automatically into authenticated tools (`check_wallet_balance`, `get_order_history`, `prepare_checkout`, `complete_checkout`).
- **`cart`**: Array of dictionaries representing the client's current cart state (`productId`, `quantity`). Sent by the React frontend on every turn; the agent reads this state to validate inventory, compute order totals, and verify checkout feasibility.
- **`actions`**: Cumulative list of structured UI directives generated during tool execution (e.g., `product_results`, `add_to_cart`, `checkout_confirmation`, `checkout`, `human_handoff`).
- **`action`**: The most recent primary action, serialized in the API response for direct consumption by frontend UI components.

---

## 2. Graph Compilation (`graph.py`)

Located in [`agent/graph.py`](file:///d:/ai-ecommerce-platform/agent/graph.py):

```python
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver

from state import AgentState
from nodes import assistant_node, tools_node, should_continue

workflow = StateGraph(AgentState)

workflow.add_node("assistant", assistant_node)
workflow.add_node("tools", tools_node)

workflow.add_edge(START, "assistant")

workflow.add_conditional_edges(
    "assistant",
    should_continue,
    {
        "tools": "tools",
        END: END
    }
)

workflow.add_edge("tools", "assistant")

memory = MemorySaver()
app = workflow.compile(checkpointer=memory)
```

### Execution Lifecycle:
1. **Entry**: Execution begins at `START` and routes immediately to `assistant_node`.
2. **Evaluation**: `assistant_node` prepends `SYSTEM_PROMPT` (if not already present), caches the model client, and invokes Google Gemini.
3. **Routing**: `should_continue` inspects the resulting `AIMessage`. If `AIMessage.tool_calls` is non-empty, execution transitions to `tools_node`. Otherwise, execution terminates at `END`.
4. **Re-entry**: `tools_node` executes all requested tools in sequence, appends corresponding `ToolMessage` instances to state, and feeds back to `assistant_node` so the LLM can generate a conversational response incorporating the tool outputs.

---

## 3. Conversational Memory & Thread Isolation

Memory is scoped to a unique `thread_id` using LangGraph's `MemorySaver`:

```python
config = {"configurable": {"thread_id": session_id}}
final_output = await asyncio.to_thread(agent_graph.invoke, initial_state, config)
```

### Operational Mechanics:
- When a `session_id` is supplied by the frontend (or generated as a `uuid4`), `MemorySaver` snapshots the entire `AgentState` under that key upon graph exit.
- On subsequent requests sharing that `thread_id`, historical messages are retrieved automatically and merged with new incoming messages via the `add_messages` reducer.
- **Client Session Isolation**: State cannot leak across different `session_id` threads.
- **Production Note**: `MemorySaver` stores state in process memory. For horizontally-scaled deployments across multiple container replicas, replace `MemorySaver` with `@langchain/langgraph-checkpoint-postgres` or Redis checkpointer to persist sessions across instances.

---

## 4. Resilience Architecture: Circuit Breaker & Failover

Located in [`agent/nodes.py`](file:///d:/ai-ecommerce-platform/agent/nodes.py):

```
┌────────────────────────────────────────────────────────┐
│               invoke_llm_with_resilience                │
└──────────────────────────┬─────────────────────────────┘
                           │
             Is Circuit Open? (failures >= 3 && elapsed < 30s)
                     /           \
                   NO             YES (Bypass Primary)
                  /                 \
        [ Try PRIMARY_MODEL ]     [ Try FALLBACK_MODELS ]
        - Attempt 1 (0.4s backoff)- gemini-2.5-flash
        - Attempt 2 (0.8s backoff)- gemini-3.1-flash-lite
                  │                 │
         Success? ├── YES ────────► Reset failures = 0 & Return
                  │
                  NO (Record failure)
                  │
        Failures >= 3? ──► Open circuit (opened_at = now)
                  │
        Fallback to candidate models
```

### Configuration Parameters:
- `PRIMARY_MODEL`: Defaults to `gemini-3.5-flash-lite`. Configurable via `GEMINI_PRIMARY_MODEL`.
- `FALLBACK_MODELS`: Defaults to `gemini-2.5-flash,gemini-3.1-flash-lite-preview`. Configurable via `GEMINI_FALLBACK_MODELS`.
- `_CIRCUIT_FAILURE_THRESHOLD`: `3` consecutive exceptions.
- `_CIRCUIT_COOLDOWN_SECONDS`: `30.0` seconds cooldown window before probing primary again.
- **Exponential Backoff**: `time.sleep(0.4 * (2 ** attempt))` on retries.
- **Client Caching**: Model clients are memoized via `@lru_cache(maxsize=8)` to avoid recurring TLS handshake and gRPC/REST connection overhead:
  ```python
  @lru_cache(maxsize=8)
  def get_llm(model_name: str = PRIMARY_MODEL):
      api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
      llm = ChatGoogleGenerativeAI(
          model=model_name,
          api_key=api_key,
          temperature=0.2,
      )
      return llm.bind_tools(ALL_TOOLS)
  ```

---

## 5. Thread Pool Offloading & Async Gateway

FastAPI operates on an asynchronous event loop (`async/await`). Because LangGraph execution and HTTPX tool invocations are synchronous/blocking operations, executing `agent_graph.invoke` directly in an `async def` route would block the event loop for all concurrent requests.

### Offloading Pattern:
```python
# main.py
final_output = await asyncio.to_thread(agent_graph.invoke, initial_state, config)
```
`asyncio.to_thread` runs the synchronous LangGraph ReAct execution in Python's default `ThreadPoolExecutor`, freeing the main event loop to handle concurrent HTTP connections, rate-limit evaluations, and health probes.

