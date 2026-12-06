# Architecture Research

**Domain:** Full-Stack Luxury E-Commerce Platform
**Researched:** 2026-12-06
**Confidence:** HIGH

## Standard Architecture

### System Overview

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             React 19 + Vite 8 Storefront & Admin SPA (`frontend/`)      │
│  Public Storefront (/ , /collections, /products/:slug)                  │
│  Customer Account (/login, /register, /checkout, /orders)               │
│  Admin Dashboard (/admin/*) — Lazy-loaded & RBAC-guarded                │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS / Vite `/api` Proxy (JSON + Cookies)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│             Node.js + Express 5 Layered API (`backend/src/`)            │
│  Middleware: helmet -> cors -> pino-http -> rateLimit -> cookieParser   │
│  Routes -> Zod Validation -> Auth/RBAC -> Controllers -> Services       │
│  Webhook Route: Raw body signature verification (`/api/webhooks/razorpay`)│
└──────────────┬───────────────────────────────────────────┬──────────────┘
               │ Prisma 7 (`@prisma/adapter-pg`)           │ HTTPS SDK
               ▼                                           ▼
┌─────────────────────────────────────┐     ┌─────────────────────────────┐
│  PostgreSQL 16 (`docker-compose`)   │     │  Razorpay Payment Gateway   │
│  Users, RefreshTokens, Addresses,   │     │  Orders API + Checkout Modal│
│  Categories, Products, Variants,    │     │  + Signed Webhooks          │
│  Images, Carts, Wishlists, Promos,  │     └─────────────────────────────┘
│  Orders, OrderItems, PaymentEvents  │
└─────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `backend/src/routes/` | Route registration, rate-limit binding, middleware composition | Express 5 Router modules per domain (`auth`, `catalog`, `cart`, `wishlist`, `checkout`, `orders`, `admin`, `webhooks`) |
| `backend/src/validators/` | Request & query schema enforcement | Zod 4 schemas validating `body`, `params`, `query` before controllers |
| `backend/src/middleware/` | Cross-cutting security & error handling | `auth.js` (`requireAuth`, `requireAdmin`), `validate.js`, `rateLimit.js`, `errorHandler.js` |
| `backend/src/controllers/` | HTTP request/response mapping & cookie handling | Thin handlers extracting validated input and calling services |
| `backend/src/services/` | Business logic, pricing calculations, Prisma transactions | Pure domain services (`authService`, `catalogService`, `cartService`, `orderService`, `paymentService`, `adminService`) |
| `backend/src/config/` | Env validation, Prisma/PG pool, Pino logger, Razorpay client | Fail-fast Zod env parsing at startup; singleton `prisma` via `PrismaPg` |
| `frontend/src/services/api.js` | Typed/centralized HTTP client with automatic access-token refresh | `fetch` wrapper with `credentials: 'include'`, 401 refresh retry queue, normalized errors |

## Recommended Project Structure

```text
backend/
├── prisma/
│   ├── schema.prisma          # PostgreSQL models + explicit client output
│   ├── migrations/            # Versioned SQL migrations
│   └── seed.js                # Idempotent seed matching existing catalog.js items + admin
├── prisma.config.js           # Prisma 7 config (DATABASE_URL, migrations, seed)
├── src/
│   ├── app.js                 # Express 5 app factory (testable without listen())
│   ├── server.js              # Bootstraps env, DB check, HTTP server, graceful shutdown
│   ├── config/
│   │   ├── env.js             # Zod-validated environment schema
│   │   ├── db.js              # pg.Pool + PrismaPg + PrismaClient singleton
│   │   ├── logger.js          # Pino logger with sensitive header redaction
│   │   └── razorpay.js        # Razorpay SDK wrapper
│   ├── middleware/            # auth, rbac, validate, rateLimit, errorHandler
│   ├── routes/                # Domain Express routers
│   ├── validators/            # Zod request schemas
│   ├── controllers/           # Thin HTTP adapters
│   └── services/              # Transactional domain business logic
└── tests/                     # Vitest + Supertest API & service tests
```

## Architectural Patterns

### Pattern 1: Raw-Body Webhook Route Ordering
**What:** Register `express.raw({ type: 'application/json' })` specifically on `/api/webhooks/razorpay` *before* global `express.json()`.
**When to use:** Always for Razorpay webhook HMAC verification.
**Trade-offs:** Slightly explicit `app.js` route ordering, but guarantees exact raw payload bytes for `crypto.createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)`.

### Pattern 2: Server-Authoritative Pricing & Atomic Order Creation
**What:** Checkout accepts `{ addressId, promoCode }` (deriving items from authenticated DB cart or verified variant IDs), calculates subtotal/discount/shipping/total strictly from PostgreSQL `ProductVariant.pricePaise` inside `prisma.$transaction`, and decrements stock conditionally (`stock: { gte: item.quantity }`) or tracks reservation expiry.
**When to use:** Every order creation and Razorpay order initialization.

### Pattern 3: App Factory Separation (`app.js` vs `server.js`)
**What:** Export configured Express `app` from `backend/src/app.js` without calling `app.listen()`.
**When to use:** Enables `supertest(app)` integration testing with zero port conflicts.

## Data Flow

### Authenticated Cart Merge & Checkout Flow

```text
1. Guest adds variant -> StorefrontContext persists { variantId, quantity } in localStorage
2. User logs in -> AuthContext receives accessToken (memory) + HttpOnly refresh cookie
3. Frontend calls POST /api/cart/merge with guest items -> backend merges quantities capped at variant.stock
4. Checkout page submits shipping address + optional promoCode -> POST /api/checkout/create-order
5. Backend runs Prisma transaction -> validates stock & promo -> creates Order (PENDING) + Razorpay Order
6. Frontend opens Razorpay Checkout -> sends razorpay_order_id, razorpay_payment_id, razorpay_signature to POST /api/checkout/verify
7. Backend verifies HMAC signature -> marks Order PAID -> decrements stock & clears cart (idempotent with webhook)
```

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k users | Single Express 5 monolith + `pg.Pool` + PostgreSQL 16 (Docker/managed) + static Vite build |
| 1k-100k users | Add PostgreSQL indexes on `slug`, `categoryId`, `order.userId`, `status`, `createdAt`; CDN for assets; Redis for rate limits & catalog read caching |
| 100k+ users | Read replicas, background job queue (BullMQ) for emails/analytics, object storage CDN |

## Anti-Patterns

- **Mutating `pricePaise` on `OrderItem` via relation:** Always snapshot `productTitle`, `variantLabel`, `sku`, and `unitPricePaise` on `OrderItem` at purchase time so later catalog edits never alter historical invoices.
- **Replacing existing `StorefrontContext` consumers piecemeal with broken props:** Keep existing hook signatures (`useStorefront`) working while backing them with guest `localStorage` + `/api/cart` & `/api/wishlist` sync.
- **Putting admin routes inside the public customer bundle:** Lazy-load `/admin/*` routes in `frontend/src/App.jsx` so shoppers never download admin dashboard code.

---
*Architecture research for: Luxury E-Commerce Platform*
*Researched: 2026-12-06*
