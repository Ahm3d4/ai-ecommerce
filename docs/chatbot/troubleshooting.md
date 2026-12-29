# Chatbot Troubleshooting & Operational Diagnostics

## Diagnostic Quick-Reference

| Symptom / Error | Probable Root Cause | Resolution |
| :--- | :--- | :--- |
| **HTTP 503: Missing Google Gemini API key** | `GOOGLE_API_KEY` or `GEMINI_API_KEY` not present in environment or `agent/.env`. | Set `GOOGLE_API_KEY=AIzaSy...` in `agent/.env` or system environment. |
| **HTTP 500: Connection refused (5047)** | ASP.NET Core backend server is offline or bound to different port. | Verify backend is running on `http://localhost:5047`. Override via `BACKEND_API_URL`. |
| **HTTP 429: Too Many Requests** | Client exceeded 30 requests/minute sliding-window limit. | Wait 60 seconds or increase `RATE_LIMIT_PER_MINUTE=120` in `.env`. |
| **CORS Blocked in Browser** | Frontend origin missing from `CORS_ALLOWED_ORIGINS`. | Set `CORS_ALLOWED_ORIGINS="http://localhost:5173,http://localhost:3000"`. |
| **Tools Node: Unknown tool 'XYZ'** | Tool was invoked by LLM but not added to `ALL_TOOLS`. | Register tool in `ALL_TOOLS` array in `agent/tools.py`. |
| **Cart items not syncing to agent** | Frontend sent empty cart array in request payload. | Verify `useCart()` context is passed into `payloadCart` in `AgentDrawer.tsx`. |
| **Wallet balance returns 'Auth required'** | `authToken` missing from browser `localStorage`. | Log into store account; verify Bearer token in request headers. |

---

## 1. Google Gemini API Key Configuration

The agent requires a valid Google Gemini API key. During startup and runtime, `nodes.py` inspects both process environment variables and `agent/.env`:

```bash
# agent/.env
GOOGLE_API_KEY="AIzaSyYourGeminiApiKeyHere"
GEMINI_PRIMARY_MODEL="gemini-3.5-flash-lite"
GEMINI_FALLBACK_MODELS="gemini-2.5-flash,gemini-3.1-flash-lite-preview"
```

### Verification:
```bash
python -c "
import os
from dotenv import load_dotenv
load_dotenv('agent/.env')
key = os.getenv('GOOGLE_API_KEY')
print('Key loaded successfully:' if key else 'Key missing!')
"
```

---

## 2. Backend Connectivity & Port Conflicts

All catalog, product detail, and order tools connect to the ASP.NET Core REST API.

- **Default URL**: `http://localhost:5047/api`
- **Configuration**: Override by exporting `BACKEND_API_URL`:
  ```bash
  export BACKEND_API_URL="http://127.0.0.1:5047/api"
  ```

### Health Probe:
```bash
curl -I http://localhost:5047/api/products
# Expected: HTTP/1.1 200 OK
```

If the connection is refused, verify the .NET application is running:
```powershell
Get-Process -Name "EcommerceApi"
```

---

## 3. Rate Limiter Diagnostics & Prometheus Metrics

The FastAPI gateway maintains sliding-window request timestamps per client IP.

### Inspecting Metrics:
```bash
curl http://localhost:8000/metrics
```

Output inspection:
- `ecommerce_agent_requests_total`: Total inbound queries handled.
- `ecommerce_agent_errors_total`: Count of 4xx and 5xx errors emitted.
- `ecommerce_agent_request_duration_ms_sum`: Total duration; calculate average latency with:
  $$\text{Avg Latency} = \frac{\text{duration\_ms\_sum}}{\text{requests\_total}}$$

To adjust the limit for load testing:
```bash
# agent/.env
RATE_LIMIT_PER_MINUTE="300"
```

---

## 4. Circuit Breaker Diagnostics

When Google Gemini experiences network outages or quota exhaustion:

1. **Failure Threshold**: After 3 consecutive exceptions (`_CIRCUIT_FAILURE_THRESHOLD = 3`), the primary model is marked as failed.
2. **Circuit Trip**: The circuit opens for 30 seconds (`_CIRCUIT_COOLDOWN_SECONDS = 30.0`).
3. **Failover Execution**: During this 30-second window, all incoming user turns bypass the primary model and route immediately to `FALLBACK_MODELS` (`gemini-2.5-flash`).
4. **Self-Healing**: Once 30 seconds have elapsed, the next request probes the primary model again. If successful, `failures` resets to 0.

### Inspecting Circuit State in Code:
```python
from nodes import _circuit_state
print(f"Current failures: {_circuit_state['failures']}, Opened at: {_circuit_state['opened_at']}")
```

---

## 5. Reverse Proxy & SSE Buffering (Nginx / Cloudflare)

When deploying behind a reverse proxy (e.g. Nginx, Cloudflare), token streaming may appear buffered (tokens arriving in a single burst rather than streaming smoothly).

### Nginx Configuration:
Ensure `proxy_buffering` is disabled for the `/chat/stream` path:
```nginx
location /chat/stream {
    proxy_pass http://localhost:8000;
    proxy_set_header Connection '';
    proxy_http_version 1.1;
    chunked_transfer_encoding off;
    proxy_buffering off;
    proxy_cache off;
    proxy_read_timeout 120s;
}
```
The FastAPI server automatically sends `X-Accel-Buffering: no` in response headers to disable Nginx buffer accumulation.

