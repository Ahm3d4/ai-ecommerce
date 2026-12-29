# Frontend Integration Guide (React 19 & TypeScript)

## Consumer Component Architecture

The primary UI consumer for the chatbot service is [`AgentDrawer.tsx`](file:///d:/ai-ecommerce-platform/frontend/src/components/AgentDrawer.tsx), a persistent floating assistant drawer rendered across all customer-facing routes in the single-page application.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        AgentDrawer.tsx State Tree                      │
│                                                                        │
│   ├── isOpen: boolean                 (Controls drawer visibility)    │
│   ├── input: string                   (Active input buffer)           │
│   ├── messages: Message[]             (Historical conversation turns) │
│   │     └── Message { role, content, products?, action? }             │
│   ├── loading: boolean                (Network/inference activity)    │
│   ├── checkoutConfirmation: number    (Pending order total prompt)    │
│   ├── sessionId: string               (Thread ID in localStorage)     │
│   └── requestController: Ref          (AbortController for cancelling)│
└────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Session Persistence & Thread Tracking

To ensure conversational continuity when customers navigate between store pages (e.g. Home, Product Details, Cart, Profile), the session thread ID is maintained in `localStorage`:

```typescript
const [sessionId, setSessionId] = useState<string>(() => {
  const existing = localStorage.getItem('agentSessionId');
  if (existing) return existing;
  const newId = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'session_' + Math.random().toString(36).substring(2);
  localStorage.setItem('agentSessionId', newId);
  return newId;
});
```

### Conversation Reset:
When a customer clicks the refresh button (`RefreshIcon`), the thread is severed:
```typescript
const resetConversation = () => {
  const newId = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'session_' + Math.random().toString(36).substring(2);
  localStorage.setItem('agentSessionId', newId);
  setSessionId(newId);
  setMessages([]);
  setCheckoutConfirmation(null);
};
```
Because LangGraph checkpoints state under `thread_id`, issuing a new `session_id` instantly spins up a fresh, empty `AgentState` while preserving server-side memory for historical analysis.

---

## 2. Server-Sent Events (SSE) Reader Implementation

Unlike legacy chatbots that poll or block until full paragraph completion, `AgentDrawer.tsx` consumes the `/chat/stream` endpoint via native `ReadableStream` decoding.

### Stream Consumption Algorithm:

```typescript
const res = await fetch(`${ASSISTANT_BASE_URL}/chat/stream`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  },
  body: JSON.stringify({
    message: userText,
    cart: payloadCart,
    session_id: sessionId,
  }),
  signal: requestController.current.signal,
});

if (!res.ok || !res.body) throw new Error('Failed to connect to AI assistant');

// Optimistically append empty assistant message to receive incoming tokens
setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

const reader = res.body.getReader();
const decoder = new TextDecoder();
let buffer = '';
let streamedReply = '';

while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });

  const lines = buffer.split('\n');
  buffer = lines.pop() ?? ''; // Retain incomplete trailing line in buffer

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith('data:')) continue;
    const jsonStr = line.slice(5).trim();
    if (!jsonStr) continue;

    try {
      const event = JSON.parse(jsonStr);

      // 1. Process progressive token chunk
      if (event.type === 'token' && event.content) {
        streamedReply += event.content;
        const currentText = streamedReply;
        setMessages(prev => {
          const updated = [...prev];
          const lastIdx = updated.length - 1;
          if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
            updated[lastIdx] = { ...updated[lastIdx], content: currentText };
          }
          return updated;
        });
      } 
      // 2. Process final completion payload
      else if (event.type === 'done') {
        dispatchActions(event.action, event.reply || streamedReply);
      }
    } catch {
      // Ignore partial JSON chunks until buffer completes
    }
  }
}
```

---

## 3. Structured Action Dispatching

When the `done` event is received, `AgentDrawer.tsx` inspects `event.action` to trigger reactive UI side-effects:

```typescript
const primaryAction = event.action;

// 1. Automatic Add-to-Cart Side-Effect
if (primaryAction?.type === 'add_to_cart' && primaryAction.product) {
  const product = primaryAction.product as Product;
  const qty = Number(primaryAction.quantity) || 1;
  for (let i = 0; i < qty; i += 1) {
    addToCart(product); // Dispatches to CartContext
  }
}

// 2. Clear Cart upon Confirmed Checkout
if (primaryAction?.type === 'checkout') {
  clearCart();
  setCheckoutConfirmation(null);
}

// 3. Render Interactive Checkout Confirmation Modal
if (primaryAction?.type === 'checkout_confirmation') {
  setCheckoutConfirmation(primaryAction.total);
}

// 4. Attach Product Recommendation Cards to Message
setMessages(prev => {
  const updated = [...prev];
  const lastIdx = updated.length - 1;
  if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
    updated[lastIdx] = {
      role: 'assistant',
      content: finalReply,
      products: primaryAction?.type === 'product_results' ? primaryAction.products : undefined,
      action: primaryAction,
    };
  }
  return updated;
});
```

---

## 4. Request Cancellation ("Stop Thinking")

If a complex tool invocation is taking too long or the user changes their mind, the frontend can cancel the active connection:

```typescript
const requestController = useRef<AbortController | null>(null);

// When starting a request:
requestController.current = new AbortController();

// When user clicks "Stop Thinking":
const stopThinking = () => {
  requestController.current?.abort();
};

// In catch block:
catch (error) {
  if (error instanceof DOMException && error.name === 'AbortError') {
    // Graceful cancellation; do not display error message to user
    return;
  }
  setMessages(prev => [
    ...prev,
    { role: 'assistant', content: 'Sorry, I ran into an issue reaching the assistant service.' }
  ]);
}
```

---

## 5. Authentication Token Injection

When an authenticated customer logs into the store, their JWT access token is stored in `localStorage.getItem('authToken')`.

The drawer automatically injects this token as a Bearer authorization header:
```typescript
const token = localStorage.getItem('authToken');
const res = await fetch(`${ASSISTANT_BASE_URL}/chat/stream`, {
  headers: {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  },
  // ...
});
```
This enables the backend agent to access protected tools (`check_wallet_balance`, `get_order_history`, `complete_checkout`) without requiring manual credential inputs.

