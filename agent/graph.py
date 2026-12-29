"""
LangGraph Workflow Definition
=============================
This module compiles the state graph with thread-level conversational memory.
"""

from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver

from state import AgentState
from nodes import assistant_node, tools_node, should_continue

# StateGraph passes one shared AgentState through each node in the workflow.
workflow = StateGraph(AgentState)

# The assistant asks Gemini what to do; the tools node executes Gemini's calls.
workflow.add_node("assistant", assistant_node)
workflow.add_node("tools", tools_node)

# Every new request starts by asking the assistant to interpret the message.
workflow.add_edge(START, "assistant")

# If Gemini requested a tool, execute it; otherwise finish the graph run.
workflow.add_conditional_edges(
    "assistant",
    should_continue,
    {
        "tools": "tools",
        END: END
    }
)

# Tool results are sent back to Gemini so it can produce the final response.
workflow.add_edge("tools", "assistant")

# MemorySaver keeps conversation state by thread_id while this process is running.
memory = MemorySaver()
app = workflow.compile(checkpointer=memory)
