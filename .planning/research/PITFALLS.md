# Pitfalls Research

**Domain:** Full-Stack Luxury E-Commerce Platform (Express 5 + Prisma 7 + PostgreSQL + Razorpay + React 19)
**Researched:** 2026-12-06
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Razorpay Payment Double-Confirmation / Race Between Callback & Webhook
**What goes wrong:** Customer completes payment; both the frontend `/api/checkout/verify` call and Razorpay's asynchronous `payment.captured` webhook arrive concurrently, double-decrementing inventory or throwing state errors.
**Why it happens:** Payment verification relies on non-idempotent `stock -= qty` updates outside a serializable/atomic guard.
**How to avoid:** Store `razorpayOrderId` (unique) and `razorpayPaymentId` (unique) on `Order` / `PaymentEvent`, run verification inside `prisma.$transaction`, and guard transition with `updateMany({ where: { id, status: 'PENDING' } })` so only the first verifier transitions `PENDING -> PAID` and decrements stock.
**Warning signs:** Negative stock counts or duplicate payment confirmation logs under retry tests.
**Phase to address:** Phase 5 (Checkout, Promo Codes & Razorpay Payments).

### Pitfall 2: Overselling Inventory During Concurrent Checkouts
**What goes wrong:** Two customers both see `stock = 1`, both create Razorpay orders, and both pay—leaving `stock = -1`.
**Why it happens:** Checking `if (variant.stock >= qty)` in JS before updating without an atomic DB condition.
**How to avoid:** Perform atomic conditional updates inside `prisma.$transaction`: `updateMany({ where: { id: variantId, stock: { gte: qty } }, data: { stock: { decrement: qty } } })` and abort if `count === 0`. Also check stock at Razorpay order creation AND payment capture (or handle refund/conflict cleanly if stock ran out between modal open and capture).
**Warning signs:** Non-transactional read-then-write stock updates in service code.
**Phase to address:** Phase 5 (Checkout & Payments) and Phase 6 (Orders).

### Pitfall 3: Prisma 7 + ESM Configuration & Adapter Traps
**What goes wrong:** `prisma migrate` or `PrismaClient` crashes at startup with missing `DATABASE_URL` or missing driver adapter errors, or Node ESM fails with `ERR_MODULE_NOT_FOUND`.
**Why it happens:** Prisma 7 removes `url` from `schema.prisma` (requiring `prisma.config.js`), requires explicit `output` in `generator client`, requires `@prisma/adapter-pg` + `pg.Pool`, and Node ESM requires `.js` extensions on all relative imports.
**How to avoid:** Configure `prisma.config.js`, set `output = "../src/generated/prisma"` in `schema.prisma`, instantiate `new PrismaClient({ adapter: new PrismaPg(pool) })` in `backend/src/config/db.js`, and verify `npm run dev` + `prisma migrate` in Phase 1.
**Warning signs:** Importing `@prisma/client` directly without generated path or omitting `.js` in relative `import` statements.
**Phase to address:** Phase 1 (Backend & PostgreSQL Foundation).

### Pitfall 4: Frontend Overlay Scroll-Lock & Auth Token Refresh Races
**What goes wrong:** Transitioning between Search/Wishlist/Cart/Checkout/Login modals leaves `document.body.style.overflow = 'hidden'` stuck (`CONCERNS.md`), or parallel API calls on mount trigger multiple simultaneous `/api/auth/refresh` rotations (causing the second request to fail refresh-token reuse detection and log the user out).
**Why it happens:** Per-component `useOverlayBehavior` overwrites `body.style.overflow` directly, and uncoordinated `fetch` wrappers fire concurrent refresh requests.
**How to avoid:** Implement a reference-counted scroll-lock manager + `Tab` focus trap in `frontend/src/hooks/useOverlayBehavior.js` (Phase 2), and use a single shared in-flight `refreshPromise` mutex in the frontend API client (Phase 3).
**Warning signs:** Page stops scrolling after closing drawers, or users get randomly logged out after idle tab resume.
**Phase to address:** Phase 2 (Frontend Hardening) and Phase 3 (Auth).

### Pitfall 5: Webhook Signature Verification Fails Because `express.json()` Consumed the Body
**What goes wrong:** `razorpay/dist/utils/razorpay-utils` or `crypto.createHmac` fails signature verification for valid Razorpay webhooks.
**Why it happens:** Global `express.json()` parses and re-stringifies JSON, changing whitespace/key ordering compared to the raw HTTP payload signed by Razorpay.
**How to avoid:** Mount `/api/webhooks/razorpay` with `express.raw({ type: 'application/json' })` BEFORE `app.use(express.json())`.
**Warning signs:** Webhook HMAC verification works only in unit tests with mocked objects, not with real Razorpay webhook payloads.
**Phase to address:** Phase 5 (Razorpay Payments).

### Pitfall 6: Leaking Existing Frontend Tech Debt Into New Features
**What goes wrong:** `/design-system` remains exposed in customer footer/mobile drawer, `ThemeContext` throws in strict-storage browsers, `PromotionalBanner` breaks dark-mode token consistency, and initial JS bundle balloons past 600+ kB once Checkout/Admin are added.
**Why it happens:** Building new pages without first fixing the known `CONCERNS.md` defects and adding route-level `React.lazy()`.
**How to avoid:** Address high-priority `CONCERNS.md` bugs, dev-gate `/design-system`, and split routes via `React.lazy()` early before adding Auth, PDP, Checkout, and Admin routes.
**Warning signs:** Vite build chunk-size warnings growing on every phase.
**Phase to address:** Phase 2 (Frontend Hardening & Test Harness).

## "Looks Done But Isn't" Checklist

- [ ] **Auth:** Refresh token rotation revokes old token family on logout and detects token reuse — not just issuing static 7-day JWTs
- [ ] **Catalog:** Product cards link to `/products/:slug`, variants carry independent SKUs/stock, and out-of-stock variants disable Add to Bag
- [ ] **Cart:** Guest cart merges into DB on login without duplicating items or exceeding available variant stock
- [ ] **Checkout:** Server ignores any client price/discount fields and verifies Razorpay signature with timing-safe comparison (`crypto.timingSafeEqual`)
- [ ] **Admin:** Every `/api/admin/*` route enforces BOTH `requireAuth` AND `requireRole('ADMIN')` (never UI-only hiding)

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Prisma 7 + ESM setup errors | Phase 1 | `prisma migrate dev` + `seed.js` + `/api/health` DB probe pass |
| Overlay scroll-lock, `ThemeContext` crash, bundle bloat | Phase 2 | Vitest + RTL tests + `vite build` clean without oversized main chunk |
| Refresh-token rotation race & RBAC bypass | Phase 3 | Supertest auth integration tests + frontend refresh mutex test |
| Cart merge duplicates / stale stock | Phase 4 | Cart merge integration tests + PDP variant stock UI tests |
| Price tampering, webhook raw-body & double capture | Phase 5 | Supertest HMAC signature + idempotency + concurrent checkout tests |
| Historical order drift after product edits | Phase 6 | OrderItem snapshot assertions after updating product price/title |

---
*Pitfalls research for: Luxury E-Commerce Platform*
*Researched: 2026-12-06*
