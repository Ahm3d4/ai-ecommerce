# Production Architecture & Scaling TODO List

## 1. Load Balancing & Caching
- [x] **Nginx Upstream Load Balancing**: Configure `upstream` blocks with sticky sessions (`ip_hash`) and passive health checks in [nginx.conf](file:///d:/ai-ecommerce-platform/frontend/nginx.conf) for multi-replica `backend` and `agent` containers.
- [x] **Redis Distributed Cache & Backplane (`redis:7-alpine`)**:
  - [x] Add Redis service to [docker-compose.yml](file:///d:/ai-ecommerce-platform/docker-compose.yml).
  - [x] Cache frequent catalog queries (`GET /api/products`) in [ProductsController.cs](file:///d:/ai-ecommerce-platform/backend/EcommerceApi/Controllers/ProductsController.cs).
  - [x] Configure Redis distributed cache in [Program.cs](file:///d:/ai-ecommerce-platform/backend/EcommerceApi/Program.cs) with automatic cache invalidation on checkout and admin updates.

## 2. Database Performance & Concurrency
- [x] **Database Indexing**: Add EF Core indexes on `Products(Category, Price)`, `Products(Name)`, `Users(Email)`, `Orders(UserId, OrderDate)`, and `Reviews(ProductId, CreatedAt)` in [AppDbContext.cs](file:///d:/ai-ecommerce-platform/backend/EcommerceApi/Data/AppDbContext.cs).
- [x] **Optimistic Concurrency & Double-Spend Protection**: Add `[ConcurrencyCheck]` on `Product.StockQuantity` and `Wallet.Balance` with `409 Conflict` handling in [CheckoutController.cs](file:///d:/ai-ecommerce-platform/backend/EcommerceApi/Controllers/CheckoutController.cs) and [WalletsController.cs](file:///d:/ai-ecommerce-platform/backend/EcommerceApi/Controllers/WalletsController.cs).
- [x] **Read-Query Optimization (`AsNoTracking`)**: Bypass EF Core change-tracking overhead on read-only catalog search and order history queries.

## 3. Asynchronous Processing & Message Queues
- [x] **Background Worker / Message Queue (`Channel<OrderPlacedEvent>` + `OrderProcessingWorker`)**: Offload post-checkout tasks (automated order confirmation, receipt notification in `ChatMessages`, background cache invalidation, and latency analytics) to [OrderEventQueue.cs](file:///d:/ai-ecommerce-platform/backend/EcommerceApi/Services/OrderEventQueue.cs) and [OrderProcessingWorker.cs](file:///d:/ai-ecommerce-platform/backend/EcommerceApi/Services/OrderProcessingWorker.cs) so `POST /api/checkout` returns immediately.

## 4. AI Agent & LLM Enhancements
- [x] **Token Streaming (SSE)**: Add `POST /chat/stream` streaming endpoint in [main.py](file:///d:/ai-ecommerce-platform/agent/main.py) and stream responses word-by-word in [AgentDrawer.tsx](file:///d:/ai-ecommerce-platform/frontend/src/components/AgentDrawer.tsx).
- [x] **Semantic Vector Search (RAG)**: Add hybrid semantic + concept-expanded vector similarity (`semantic_search_products`) to `search_catalog` in [tools.py](file:///d:/ai-ecommerce-platform/agent/tools.py) for natural-language product discovery.
- [x] **LLM Circuit Breaker & Fallback Model**: Add retry with exponential backoff, circuit breaker state, and automatic fallback model routing (`invoke_llm_with_resilience`) in [nodes.py](file:///d:/ai-ecommerce-platform/agent/nodes.py).

## 5. Edge Network, CDN & Security Hardening
- [x] **Nginx Edge Rate-Limiting & Security Headers**: Add `limit_req_zone` (`api_limit`, `assistant_limit`), immutable static asset caching, and security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) in [nginx.conf](file:///d:/ai-ecommerce-platform/frontend/nginx.conf).
- [x] **HTTPS / TLS Termination**: Configure automated Let's Encrypt SSL & HSTS termination in [Caddyfile](file:///d:/ai-ecommerce-platform/Caddyfile) and Cloudflare proxy compatibility.
- [x] **Container Hardening & Network Isolation**: Run `.NET` (`USER $APP_UID`) and `Python` (`USER appuser`) containers as non-root users in [backend/EcommerceApi/Dockerfile](file:///d:/ai-ecommerce-platform/backend/EcommerceApi/Dockerfile) and [agent/Dockerfile](file:///d:/ai-ecommerce-platform/agent/Dockerfile), and bind internal service ports strictly to `127.0.0.1` in [docker-compose.yml](file:///d:/ai-ecommerce-platform/docker-compose.yml).

## 6. Observability & CI/CD Automation
- [x] **GitHub Actions CI/CD Pipeline (`.github/workflows/ci-cd.yml`)**: Automate `dotnet test`, `npm run build`, Python verification, and Docker builds on every push/PR in [ci-cd.yml](file:///d:/ai-ecommerce-platform/.github/workflows/ci-cd.yml).
- [x] **Centralized Monitoring & Structured Logging**: Add Prometheus `/api/metrics` & `/metrics` endpoints, correlation ID tracking (`X-Correlation-ID`), and structured request latency logging in [MetricsAndLoggingMiddleware.cs](file:///d:/ai-ecommerce-platform/backend/EcommerceApi/Middleware/MetricsAndLoggingMiddleware.cs) and [main.py](file:///d:/ai-ecommerce-platform/agent/main.py).
