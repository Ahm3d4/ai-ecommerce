"""
E-Commerce Agent Nodes & ReAct Workflow Engine
==============================================
This module implements the nodes that power the ReAct (Reasoning + Acting) loop
for the AI Shopping Assistant.
"""

import inspect
import os
import time
from functools import lru_cache
from pathlib import Path
from typing import Any

import httpx
from langchain_core.messages import SystemMessage, ToolMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import END

from state import AgentState
from tools import ALL_TOOLS, BACKEND_API_URL, TOOLS_BY_NAME, semantic_search_products

try:
    from langsmith import traceable
except ImportError:
    def traceable(func=None, **kwargs):
        if func is not None and callable(func):
            return func
        def decorator(fn):
            return fn
        return decorator


def _load_env_file():
    """Loads API keys from agent/.env into os.environ if present."""
    dotenv_path = Path(__file__).resolve().with_name(".env")
    if not dotenv_path.exists():
        return

    for line in dotenv_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        k = key.strip()
        v = value.strip().strip('"').strip("'")
        if v and not os.environ.get(k):
            os.environ[k] = v


def configure_langsmith() -> dict[str, Any]:
    """Configures LangSmith tracing environment variables and returns current tracing status."""
    _load_env_file()
    api_key = os.getenv("LANGSMITH_API_KEY") or os.getenv("LANGCHAIN_API_KEY")
    tracing_setting = os.getenv("LANGSMITH_TRACING") or os.getenv("LANGCHAIN_TRACING_V2")
    tracing_enabled = tracing_setting.lower() in ("true", "1", "yes") if tracing_setting else True

    project = os.getenv("LANGSMITH_PROJECT") or os.getenv("LANGCHAIN_PROJECT") or "nextgen-ecommerce-agent"
    endpoint = os.getenv("LANGSMITH_ENDPOINT") or os.getenv("LANGCHAIN_ENDPOINT") or "https://api.smith.langchain.com"

    if api_key and tracing_enabled:
        os.environ["LANGSMITH_TRACING"] = "true"
        os.environ["LANGCHAIN_TRACING_V2"] = "true"
        os.environ["LANGSMITH_API_KEY"] = api_key
        os.environ["LANGCHAIN_API_KEY"] = api_key
        os.environ["LANGSMITH_PROJECT"] = project
        os.environ["LANGCHAIN_PROJECT"] = project
        os.environ["LANGSMITH_ENDPOINT"] = endpoint
        return {
            "enabled": True,
            "project": project,
            "endpoint": endpoint,
            "has_api_key": True
        }

    return {
        "enabled": False,
        "project": project,
        "endpoint": endpoint,
        "has_api_key": bool(api_key)
    }


def get_langsmith_status() -> dict[str, Any]:
    """Returns the current LangSmith status dictionary."""
    return configure_langsmith()


_load_env_file()
configure_langsmith()

# The primary model is tried first; fallback models keep the assistant available
# when the primary provider/model is temporarily unavailable.
PRIMARY_MODEL = os.getenv("GEMINI_PRIMARY_MODEL", "gemini-3.5-flash-lite")
FALLBACK_MODELS = [
    m.strip()
    for m in os.getenv("GEMINI_FALLBACK_MODELS", "gemini-2.5-flash,gemini-3.1-flash-lite-preview").split(",")
    if m.strip() and m.strip() != PRIMARY_MODEL
]

_CIRCUIT_FAILURE_THRESHOLD = 3
_CIRCUIT_COOLDOWN_SECONDS = 30.0
_circuit_state: dict[str, float | int] = {
    "failures": 0,
    "opened_at": 0.0,
}


@lru_cache(maxsize=8)
def get_llm(model_name: str = PRIMARY_MODEL):
    """Initializes and caches a Gemini LLM instance bound with our e-commerce tools."""
    # The cache prevents creating a new network client for every chat message.
    api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "Missing Google Gemini API key. Please ensure GOOGLE_API_KEY is set in your "
            "environment or present in agent/.env."
        )

    llm = ChatGoogleGenerativeAI(
        model=model_name,
        api_key=api_key,
        temperature=0.2,
    )
    # Binding tools lets Gemini return structured tool calls instead of plain text
    # when it needs catalog, account, cart, or checkout data.
    return llm.bind_tools(ALL_TOOLS)


@traceable(name="invoke_llm_with_resilience", run_type="llm")
def invoke_llm_with_resilience(prompt_messages: list[Any]):
    """Invokes the primary LLM with exponential backoff retry, circuit breaker, and fallback model routing."""
    # A circuit-open primary model is skipped temporarily after repeated failures.
    now = time.monotonic()
    circuit_open = (
        int(_circuit_state["failures"]) >= _CIRCUIT_FAILURE_THRESHOLD
        and (now - float(_circuit_state["opened_at"])) < _CIRCUIT_COOLDOWN_SECONDS
    )

    candidate_models = list(FALLBACK_MODELS) if circuit_open else [PRIMARY_MODEL, *FALLBACK_MODELS]
    last_error: Exception | None = None

    for idx, model_name in enumerate(candidate_models):
        # The first primary-model attempt gets one retry; fallback models get one
        # attempt so a request can fail over quickly.
        max_attempts = 2 if idx == 0 and not circuit_open else 1
        for attempt in range(max_attempts):
            try:
                llm = get_llm(model_name)
                response = llm.invoke(prompt_messages)
                if model_name == PRIMARY_MODEL:
                    _circuit_state["failures"] = 0
                return response
            except Exception as err:
                last_error = err
                if model_name == PRIMARY_MODEL:
                    _circuit_state["failures"] = int(_circuit_state["failures"]) + 1
                    if int(_circuit_state["failures"]) >= _CIRCUIT_FAILURE_THRESHOLD:
                        _circuit_state["opened_at"] = time.monotonic()
                if attempt + 1 < max_attempts:
                    time.sleep(0.4 * (2 ** attempt))

    if last_error:
        raise last_error
    raise RuntimeError("No LLM models configured.")


SYSTEM_PROMPT = SystemMessage(
    content=(
        "You are the intelligent AI Shopping Assistant for NextGen E-Commerce, a modern "
        "online shopping platform.\n\n"
        "Your Goals & Capabilities:\n"
        "1. Product Discovery: Help customers find products, browse categories, filter by price, "
        "and discover items using `search_catalog`.\n"
        "   - The catalog is gaming-first: prioritize consoles, handhelds, PC components, "
        "gaming peripherals, displays, audio, VR, racing gear, streaming equipment, and smart-home gear.\n"
        "2. Specifications & Reviews: Answer questions about product specs using `get_product_details` "
        "and summarize customer opinions using `get_product_reviews`.\n"
        "3. Comparisons: Provide clear side-by-side product comparisons using `compare_products`.\n"
        "4. Store Policies & RAG Retrieval: Answer customer questions regarding returns, refunds, shipping, delivery "
        "times, payment methods, warranties, price matching, or order cancellations using `get_store_policy`. "
        "Pass the customer's specific question or topic directly to `get_store_policy` to retrieve the exact official policy clauses via vector RAG search.\n"
        "5. Account & Wallet: Check in-app wallet balance (`check_wallet_balance`) and track past "
        "orders (`get_order_history`). If the user is not logged in, politely inform them to sign in.\n"
        "6. Cart & Purchasing:\n"
        "   - Add items to the cart using `add_to_cart`.\n"
        "   - When the user asks to checkout or buy items in their cart, ALWAYS invoke `prepare_checkout` "
        "first to validate stock and present the order total for confirmation.\n"
        "   - Only invoke `complete_checkout` when the user has explicitly confirmed the purchase "
        "(e.g., 'Confirm checkout', 'Yes, place my order').\n"
        "7. Human Escalation: If a customer requests a human agent, expresses frustration, or has a "
        "complex refund/dispute, use `escalate_to_human_support` to forward their case to live support.\n\n"
        "Conversation Style:\n"
        "- Friendly, helpful, concise, and professional.\n"
        "- Always maintain context across multiple turns (e.g. pronouns like 'the first one' or 'it').\n"
        "- Format prices clearly with dollar signs ($XX.XX).\n"
        "- Never invent product details or prices; rely on your tools for real data."
    )
)


def assistant_node(state: AgentState) -> dict[str, Any]:
    """Runs the LLM with conversational message history, system prompt, and circuit-breaker resilience."""
    messages = list(state.get("messages") or [])

    # The system prompt is inserted once at the front of the messages sent to
    # Gemini. It is not stored as a normal user-visible chat message.
    if not messages or not isinstance(messages[0], SystemMessage):
        prompt_messages = [SYSTEM_PROMPT, *messages]
    else:
        prompt_messages = messages

    response = invoke_llm_with_resilience(prompt_messages)

    return {"messages": [response]}


def tools_node(state: AgentState) -> dict[str, Any]:
    """Executes tool calls generated by the assistant and captures frontend actions."""
    messages = state.get("messages", [])
    last_message = messages[-1] if messages else None

    if not last_message or not getattr(last_message, "tool_calls", None):
        return {}

    tool_messages = []
    actions = list(state.get("actions") or [])
    user_token = state.get("user_id")
    current_cart = state.get("cart") or []

    # Gemini can request multiple tools in one assistant message, so each call
    # is executed and represented by its own ToolMessage.
    for tool_call in last_message.tool_calls:
        tool_name = tool_call.get("name")
        tool_args = dict(tool_call.get("args") or {})
        call_id = tool_call.get("id")

        tool_fn = TOOLS_BY_NAME.get(tool_name)
        if not tool_fn:
            tool_messages.append(
                ToolMessage(content=f"Error: Unknown tool '{tool_name}'.", tool_call_id=call_id)
            )
            continue

        sig = inspect.signature(tool_fn.func if hasattr(tool_fn, "func") else tool_fn)
        # These values come from the request state rather than from Gemini. This
        # prevents the model from choosing another user's token or cart.
        if "user_token" in sig.parameters and not tool_args.get("user_token"):
            tool_args["user_token"] = user_token
        if "cart" in sig.parameters and not tool_args.get("cart"):
            tool_args["cart"] = current_cart

        try:
            tool_result = tool_fn.invoke(tool_args)
            content_str = str(tool_result)
        except Exception as err:
            content_str = f"Tool execution error in {tool_name}: {err}"

        tool_messages.append(ToolMessage(content=content_str, tool_call_id=call_id))

        # Tool results are text for Gemini, while these extra lookups create
        # structured data that React can render immediately.
        if tool_name in {"search_catalog", "compare_products"}:
            try:
                if tool_name == "compare_products":
                    with httpx.Client(timeout=4.0) as client:
                        product_ids = tool_args.get("product_ids") or []
                        matched_products = []
                        for pid in product_ids:
                            res = client.get(f"{BACKEND_API_URL}/products/{pid}")
                            if res.status_code == 200:
                                matched_products.append(res.json())
                        if matched_products:
                            actions.append({"type": "product_results", "products": matched_products})
                else:
                    max_p = float(tool_args["max_price"]) if tool_args.get("max_price") is not None else None
                    prods = semantic_search_products(
                        keyword=tool_args.get("keyword"),
                        category=tool_args.get("category"),
                        max_price=max_p,
                        limit=5,
                    )
                    if prods:
                        actions.append({"type": "product_results", "products": prods[:5]})
            except Exception:
                pass

        elif tool_name == "add_to_cart":
            pid = tool_args.get("product_id")
            qty = tool_args.get("quantity", 1)
            try:
                with httpx.Client(timeout=4.0) as client:
                    p_res = client.get(f"{BACKEND_API_URL}/products/{pid}")
                    if p_res.status_code == 200:
                        prod = p_res.json()
                        if int(prod.get("stockQuantity", 0)) >= qty:
                            actions.append({
                                "type": "add_to_cart",
                                "product": prod,
                                "quantity": qty
                            })
            except Exception:
                pass

        elif tool_name == "prepare_checkout":
            try:
                cart_items = current_cart
                total = 0.0
                with httpx.Client(timeout=4.0) as client:
                    for item in cart_items:
                        p_res = client.get(f"{BACKEND_API_URL}/products/{item.get('productId')}")
                        if p_res.status_code == 200:
                            total += float(p_res.json().get("price", 0)) * item.get("quantity", 1)
                if total > 0:
                    actions.append({"type": "checkout_confirmation", "total": total})
            except Exception:
                pass

        elif tool_name == "complete_checkout":
            if "Order #NXG-" in content_str and "placed" in content_str.lower():
                actions.append({"type": "checkout"})

        elif tool_name == "escalate_to_human_support":
            actions.append({
                "type": "human_handoff",
                "reason": tool_args.get("issue_summary", "Live support requested"),
                "redirect_url": "/chat"
            })

    latest_action = actions[-1] if actions else None
    return {
        "messages": tool_messages,
        "actions": actions,
        "action": latest_action
    }


def should_continue(state: AgentState) -> str:
    """Evaluates the assistant's output to determine whether to call tools or finish."""
    messages = state.get("messages", [])
    if not messages:
        return END

    last_message = messages[-1]
    # A tool call means the graph must visit tools before Gemini can finish.
    if getattr(last_message, "tool_calls", None):
        return "tools"

    return END
