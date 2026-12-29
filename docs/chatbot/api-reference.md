# HTTP & Server-Sent Events (SSE) API Reference

## Base Configuration

| Property | Value | Description |
| :--- | :--- | :--- |
| **Protocol** | HTTP / 1.1 | Standard REST & Server-Sent Events |
| **Default Host** | `0.0.0.0` | Listens on all interfaces |
| **Default Port** | `8000` | FastAPI HTTP listener |
| **CORS Origins** | Configurable via `CORS_ALLOWED_ORIGINS` | Defaults to `localhost:5173`, `localhost:3000`, `localhost:80` |
| **Content-Type** | `application/json` or `text/event-stream` | Depends on endpoint |

---

## Global Headers & Middleware

### 1. Request Headers
- `Content-Type: application/json` (Required for POST requests).
- `Authorization: Bearer <jwt_token>` (Optional; required for user-scoped tools like wallet, orders, checkout).
- `X-Correlation-ID: <uuid>` (Optional; propagated from client or auto-generated for distributed tracing).

### 2. Response Headers
- `X-Correlation-ID`: Unique transaction ID linking client logs with server traces.
- `X-Response-Time-Ms`: Server execution time in milliseconds (e.g. `X-Response-Time-Ms: 142.6`).

### 3. Rate Limiting Policy
- **Algorithm**: In-memory sliding-window deque per client IP.
- **Limit**: `30` requests per minute (configurable via `RATE_LIMIT_PER_MINUTE`).
- **Violation Response**: HTTP `429 Too Many Requests`.

---

## Endpoints

### 1. Liveness Probe (`GET /health`)
Evaluates service uptime. Suitable for Kubernetes liveness probes and container health checks.

- **Request**: `GET /health`
- **Response** (`200 OK`):
  ```json
  {
    "status": "ok",
    "service": "ecommerce-ai-agent",
    "version": "2.1.0"
  }
  ```

---

### 2. Prometheus Telemetry (`GET /metrics`)
Exposes process-local telemetry metrics in standard Prometheus plain-text exposition format.

- **Request**: `GET /metrics`
- **Response** (`200 OK`, `Content-Type: text/plain; charset=utf-8`):
  ```text
  # HELP ecommerce_agent_requests_total Total HTTP requests handled by the AI agent.
  # TYPE ecommerce_agent_requests_total counter
  ecommerce_agent_requests_total 42
  # HELP ecommerce_agent_errors_total Total HTTP 4xx/5xx error responses from the AI agent.
  # TYPE ecommerce_agent_errors_total counter
  ecommerce_agent_errors_total 0
  # HELP ecommerce_agent_request_duration_ms_sum Cumulative request duration in milliseconds.
  # TYPE ecommerce_agent_request_duration_ms_sum counter
  ecommerce_agent_request_duration_ms_sum 12845.20
  ```

---

### 3. Synchronous Turn (`POST /chat`)
Executes the ReAct loop to completion and returns the final conversational reply and collected actions as a single JSON payload.

- **Request**: `POST /chat`
- **Payload Schema (`ChatRequest`)**:
  ```json
  {
    "message": "What is the best mechanical keyboard in stock?",
    "cart": [
      {
        "productId": 12,
        "quantity": 1
      }
    ],
    "session_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6"
  }
  ```

- **Response (`200 OK`, `ChatResponse`)**:
  ```json
  {
    "reply": "The ASUS ROG Strix Scope II 96 is currently in stock for $179.99 with ROG NX Snow mechanical switches.",
    "action": {
      "type": "product_results",
      "products": [
        {
          "id": 14,
          "name": "ASUS ROG Strix Scope II 96 Wireless Gaming Keyboard",
          "price": 179.99,
          "stockQuantity": 15,
          "category": "Peripherals",
          "imageUrl": "/images/products/keyboard.jpg"
        }
      ]
    },
    "actions": [
      {
        "type": "product_results",
        "products": [ ... ]
      }
    ],
    "session_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6"
  }
  ```

---

### 4. Server-Sent Events Streaming (`POST /chat/stream`)
Used by `AgentDrawer.tsx` to stream conversational text tokens progressively while delivering structured actions.

- **Request**: `POST /chat/stream`
- **Payload**: Identical to `ChatRequest`.
- **Response Headers**:
  ```http
  HTTP/1.1 200 OK
  Content-Type: text/event-stream
  Cache-Control: no-cache
  Connection: keep-alive
  X-Accel-Buffering: no
  ```

#### Event Stream Protocol:

##### Token Chunk (`type: "token"`):
Emitted iteratively as the assistant's reply streams in:
```text
data: {"type": "token", "content": "The "}

data: {"type": "token", "content": "ASUS "}

data: {"type": "token", "content": "ROG "}
```

##### Completion Frame (`type: "done"`):
Emitted once upon conclusion of the turn with full text and all UI actions:
```text
data: {"type": "done", "reply": "The ASUS ROG Strix Scope II is in stock for $179.99.", "action": {"type": "product_results", "products": [...]}, "actions": [...], "session_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6"}
```

##### Error Frame (`type: "error"`):
Emitted if an exception terminates graph execution mid-stream:
```text
data: {"type": "error", "detail": "Missing Google Gemini API key."}
```

---

## Action Payload Schemas

Structured actions returned in `action` or `actions`:

### 1. `product_results`
Triggers interactive product recommendation cards in the chat drawer:
```json
{
  "type": "product_results",
  "products": [
    {
      "id": 14,
      "name": "string",
      "price": 179.99,
      "stockQuantity": 25,
      "imageUrl": "string",
      "category": "Peripherals"
    }
  ]
}
```

### 2. `add_to_cart`
Directs client to add an item to the local cart context:
```json
{
  "type": "add_to_cart",
  "product": { "id": 14, "name": "...", "price": 179.99 },
  "quantity": 1
}
```

### 3. `checkout_confirmation`
Triggers an interactive order confirmation modal with computed total:
```json
{
  "type": "checkout_confirmation",
  "total": 194.39
}
```

### 4. `checkout`
Confirms successful order creation; directs client to clear cart:
```json
{
  "type": "checkout"
}
```

### 5. `human_handoff`
Redirects user to live human support page:
```json
{
  "type": "human_handoff",
  "reason": "Customer dispute regarding damaged parcel",
  "redirect_url": "/chat"
}
```

---

## HTTP Error Codes

| Status Code | Reason | Example Detail |
| :--- | :--- | :--- |
| `400 Bad Request` | Empty or whitespace-only message | `{"detail": "Message cannot be empty."}` |
| `429 Too Many Requests` | Exceeded 30 requests/minute limit | `{"detail": "Too many requests to the AI assistant. Please wait a moment and try again."}` |
| `500 Internal Server Error`| Unhandled tool or runtime exception | `{"detail": "Agent error: Connection refused to backend API"}` |
| `503 Service Unavailable` | Google Gemini API key missing or provider error | `{"detail": "Missing Google Gemini API key."}` |

