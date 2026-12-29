# Conversation Flow & Decision Logic

## End-to-End Turn Sequence

The following sequence diagram details the full lifecycle of a conversational turn, from user input in the React frontend to asynchronous execution in the LangGraph engine and backend API:

```mermaid
sequenceDiagram
    autonumber
    actor User as Customer
    participant UI as AgentDrawer.tsx (React)
    participant API as FastAPI (:8000)
    participant Engine as LangGraph (Thread Pool)
    participant Gemini as Google Gemini API
    participant Backend as ASP.NET Core API (:5047)

    User->>UI: Types query & submits
    UI->>API: POST /chat/stream {message, cart, session_id}
    API->>API: Check rate limit & extract Bearer token
    API->>Engine: asyncio.to_thread(agent_graph.invoke, state, config)
    
    rect rgb(20, 25, 40)
        Note over Engine,Gemini: ReAct Loop (Iteration 1)
        Engine->>Gemini: assistant_node: Invoke with tools & message history
        Gemini-->>Engine: AIMessage with tool_calls [search_catalog(keyword="keyboard")]
        Engine->>Engine: should_continue -> "tools"
        Engine->>Backend: tools_node: GET /api/products (semantic search)
        Backend-->>Engine: 200 OK [Matching products array]
        Engine->>Engine: Extract action: {type: "product_results", products: [...]}
        Engine->>Gemini: assistant_node: Provide ToolMessage with search output
        Gemini-->>Engine: AIMessage text: "Here are top gaming keyboards..." (No tool_calls)
        Engine->>Engine: should_continue -> END
    end

    Engine-->>API: final_output (messages, actions, action)
    API-->>UI: SSE: data: {"type": "token", "content": "Here "}
    API-->>UI: SSE: data: {"type": "token", "content": "are "}
    API-->>UI: SSE: data: {"type": "done", "reply": "...", "action": {...}}
    UI->>UI: Render text + interactive Product Cards
    UI-->>User: Displays assistant reply
```

---

## Decision Trees by Intent

The agent classifies user queries into distinct intent pathways governed by the system instructions in `agent/nodes.py`.

### 1. Product Discovery & Filtering
- **Input Examples**: "Find a 4K OLED gaming monitor under $800", "Show me wireless headsets for PS5".
- **Tool Trigger**: `search_catalog(keyword=..., category=..., max_price=...)`.
- **Backend Flow**: Calls `semantic_search_products` in `tools.py` which retrieves all active products from `/api/products` and applies sparse vector similarity scoring.
- **Frontend Action**: Emits `{"type": "product_results", "products": [...]}` causing `AgentDrawer.tsx` to render interactive product cards.

### 2. Product Specifications & Sentiment
- **Input Examples**: "What switches does the ROG Strix keyboard use?", "What do people say about the RTX 4090?".
- **Tool Triggers**: 
  - `get_product_details(product_id=...)` -> `GET /api/products/{id}`.
  - `get_product_reviews(product_id=...)` -> `GET /api/reviews/product/{id}`.
- **Resolution**: Computes average star rating and groups feedback into positive/critical sentiment summaries.

### 3. Side-by-Side Product Comparison
- **Input Examples**: "Compare the Xbox Series X and the PS5 Slim", "What is the difference between product 12 and product 15?".
- **Tool Trigger**: `compare_products(product_ids=[...])`.
- **Output Contract**: Formats comparison attributes (Price, Category, Stock, Description, Specifications) into a Markdown table and emits `product_results` action with both items.

### 4. Store Policies & FAQs
- **Input Examples**: "What is your refund policy?", "How long does standard delivery take?", "What payment methods do you accept?".
- **Tool Trigger**: `get_store_policy(topic=...)`.
- **Knowledge Base**: Evaluates topic against embedded store policies: `returns`, `shipping`, `payment`, `warranty`, and `support`.

### 5. Account & Wallet Inquiries
- **Input Examples**: "How much money do I have in my wallet?", "Show my previous orders".
- **Tool Triggers**:
  - `check_wallet_balance(user_token=...)` -> `GET /api/wallet`.
  - `get_order_history(user_token=...)` -> `GET /api/orders/my-orders`.
- **Auth Guard**: If `user_token` is missing or invalid, the tool immediately returns:
  `"Authentication required: Please log in to view your account details."`

---

## 2-Step Safe Checkout Protocol

To prevent accidental, unauthorized, or phantom purchases during conversational banter, the assistant enforces a strict **two-phase transaction state contract**:

```mermaid
stateDiagram-v2
    [*] --> CartBrowsing: Customer asks to buy or checkout
    CartBrowsing --> PrepareCheckout: Assistant calls prepare_checkout
    
    state PrepareCheckout {
        ValidateInventory: Verify stockQuantity >= cart quantity
        ValidateWallet: Verify wallet balance >= order total
        ComputeTotals: Sum prices + applicable taxes
    }
    
    PrepareCheckout --> ConfirmationPrompt: Emits checkout_confirmation action\nAsks customer for explicit consent
    
    ConfirmationPrompt --> CompleteCheckout: Customer explicitly confirms ("Yes", "Confirm order")
    ConfirmationPrompt --> Cancelled: Customer denies or alters cart
    
    state CompleteCheckout {
        CreateOrder: POST /api/orders
        DeductWallet: Debit customer balance
        ClearCart: Emits checkout action to clear React state
    }
    
    CompleteCheckout --> [*]: Returns Order #NXG-XXXXXX confirmation
    Cancelled --> [*]: Returns to conversational state
```

### Protocol Invariants:
1. **Never call `complete_checkout` directly**: If a user says "I want to buy everything in my cart now", the agent **MUST** call `prepare_checkout` first.
2. **Explicit Confirmation Gate**: The agent must prompt: `"Your total is $X.XX. Would you like me to confirm and place this order?"`.
3. **Execution Gate**: Only upon receiving an explicit confirmation statement (`"Confirm order"`, `"Yes, place it"`, `"Proceed with purchase"`) is `complete_checkout` called.
4. **Action Emission**:
   - `prepare_checkout` emits `{"type": "checkout_confirmation", "total": float}`.
   - `complete_checkout` emits `{"type": "checkout"}`, which triggers `clearCart()` in the React context.

---

## Human Escalation & Support Handoff

When automated resolution reaches an impasse, the agent gracefully hands off the session:

- **Triggers**:
  - Explicit customer request ("I want to speak with a human", "Transfer me to an agent").
  - Persistent dissatisfaction or unresolved delivery disputes.
  - Billing errors beyond automated policy scope.
- **Tool Trigger**: `escalate_to_human_support(issue_summary=...)`.
- **Action Emitted**:
  ```json
  {
    "type": "human_handoff",
    "reason": "Customer requested assistance with damaged shipment",
    "redirect_url": "/chat"
  }
  ```
- **UI Behavior**: React drawer displays a high-priority banner with a direct routing action to `/chat` (the live human support page).

---

## Pronoun & Multi-Turn Context Resolution

Because LangGraph uses `MemorySaver` indexed by `thread_id`, the model maintains a complete message history spanning earlier turns:

### Trace Example:
- **Turn 1**: 
  - User: *"Show me gaming monitors under $500"*
  - Agent calls `search_catalog` -> returns ASUS TUF (ID: 3) and LG UltraGear (ID: 7).
- **Turn 2**: 
  - User: *"Add the second one to my cart"*
  - The model inspects the prior `AIMessage` and `ToolMessage`, resolves `"the second one"` to LG UltraGear (ID: 7), and calls `add_to_cart(product_id=7, quantity=1)`.
- **Turn 3**: 
  - User: *"Is it in stock?"*
  - The model resolves `"it"` to Product ID 7, inspects the current details or calls `get_product_details(product_id=7)`.

