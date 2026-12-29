# Chatbot Test Scenarios & Behavior Contracts

## Developer Test Suite

These recipes provide copy-pasteable API payloads, cURL commands, Python snippets, and TypeScript examples for verifying chatbot behavior contracts in development and staging environments.

---

## Scenario 1: Product Discovery with Filters

### Contract:
The agent must identify constraints (category: PC Components / GPUs, max_price: $2000), invoke `search_catalog`, return in-stock recommendations with dollar pricing, and emit a `product_results` action.

### cURL:
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Find me high-end graphics cards under $2000",
    "cart": [],
    "session_id": "test-discovery-001"
  }'
```

### Expected Response:
```json
{
  "reply": "Here are our top graphics cards under $2000 in stock:\n- ASUS ROG Strix GeForce RTX 4090 ($1,999.99) - In Stock\n- MSI Gaming GeForce RTX 4080 Super ($1,099.99) - In Stock",
  "action": {
    "type": "product_results",
    "products": [
      {
        "id": 1,
        "name": "ASUS ROG Strix GeForce RTX 4090 OC Edition",
        "price": 1999.99,
        "stockQuantity": 8,
        "category": "PC Components"
      }
    ]
  },
  "session_id": "test-discovery-001"
}
```

---

## Scenario 2: Multi-Turn Context & Pronoun Resolution

### Contract:
On Turn 2, the assistant must use conversational context to resolve pronouns like `"the first one"` or `"it"` back to the specific product ID discussed in Turn 1.

### Turn 1 (Discovery):
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Show me wireless gaming mice",
    "session_id": "test-context-002"
  }'
```

### Turn 2 (Pronoun Resolution):
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What is the battery life of the first one?",
    "session_id": "test-context-002"
  }'
```

### Expected Behavior:
The assistant inspects historical messages in `thread_id: test-context-002`, extracts the ID of the first mouse returned in Turn 1, and invokes `get_product_details(product_id=...)` to retrieve battery specifications.

---

## Scenario 3: 2-Step Safe Checkout Protocol

### Step 1: Checkout Initiation (`prepare_checkout`)
The customer initiates checkout. The agent **MUST NOT** finalize the transaction immediately.

```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <valid_customer_jwt>" \
  -d '{
    "message": "I am ready to checkout my cart",
    "cart": [
      { "productId": 14, "quantity": 1 }
    ],
    "session_id": "test-checkout-003"
  }'
```

#### Expected Step 1 Contract:
- Calls `prepare_checkout`.
- Emits action: `{"type": "checkout_confirmation", "total": 179.99}`.
- Assistant reply **MUST** ask for explicit confirmation:
  `"Your order total is $179.99. Would you like me to confirm and place this order?"`.

---

### Step 2: Explicit Confirmation (`complete_checkout`)
The customer explicitly confirms placement.

```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <valid_customer_jwt>" \
  -d '{
    "message": "Yes, please confirm and place my order",
    "cart": [
      { "productId": 14, "quantity": 1 }
    ],
    "session_id": "test-checkout-003"
  }'
```

#### Expected Step 2 Contract:
- Calls `complete_checkout`.
- Emits action: `{"type": "checkout"}` (triggers `clearCart()` in UI).
- Assistant reply **MUST** include order confirmation code:
  `"Order #NXG-XXXXXX has been placed successfully!"`.

---

## Scenario 4: Authenticated Wallet Balance Query

### Contract:
The agent extracts the customer's Bearer token from the `Authorization` header, injects it into `check_wallet_balance`, and returns the available USD balance.

```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "message": "Check my wallet balance",
    "session_id": "test-wallet-004"
  }'
```

### Unauthenticated Rejection Contract:
If the `Authorization` header is omitted:
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Check my wallet balance",
    "session_id": "test-wallet-unauth"
  }'
```
- **Expected Reply**: `"Authentication required: Please log in to view your wallet balance."`.

---

## Scenario 5: Python Developer Test Script

```python
import httpx
import uuid

BASE_URL = "http://localhost:8000"
SESSION_ID = str(uuid.uuid4())

def run_chat_test():
    with httpx.Client(timeout=15.0) as client:
        # 1. Health check
        res = client.get(f"{BASE_URL}/health")
        assert res.status_code == 200
        print("[OK] Health check passed")

        # 2. Product search turn
        payload = {
            "message": "Do you have any 360mm liquid coolers?",
            "session_id": SESSION_ID
        }
        res = client.post(f"{BASE_URL}/chat", json=payload)
        assert res.status_code == 200
        data = res.json()
        print(f"[OK] Reply received: {data['reply'][:60]}...")
        assert data.get("action") is not None
        assert data["action"]["type"] == "product_results"
        print(f"[OK] Product results action verified: {len(data['action']['products'])} items")

if __name__ == "__main__":
    run_chat_test()
```

