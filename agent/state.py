"""
Agent State Definition
======================
This module defines the shared conversational state for the LangGraph workflow.

In LangGraph, state is a data structure passed from node to node. When combined with
a checkpointer (such as LangGraph's MemorySaver), this state is automatically saved
per session/thread ID, enabling genuine multi-turn memory where the agent remembers
prior questions, products discussed, and user preferences.
"""

from typing import Annotated, Sequence, Optional, Any
from typing_extensions import TypedDict
from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages


class AgentState(TypedDict):
    """The central state dictionary maintained throughout the graph execution."""
    # `add_messages` tells LangGraph to append new messages instead of replacing
    # the previous conversation history.
    messages: Annotated[Sequence[BaseMessage], add_messages]
    # This is the customer's bearer token. It is passed to authenticated tools.
    user_id: Optional[str]
    # React sends the current cart with every request; the agent does not own it.
    cart: list[dict[str, Any]]
    # Actions are instructions for the frontend, such as rendering product cards.
    actions: list[dict[str, Any]]
    # `action` is the most recent action and is convenient for the UI response.
    action: Optional[dict[str, Any]]
