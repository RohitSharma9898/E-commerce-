# Requirements: Thrive Cart

**Defined:** 2026-12-06
**Core Value:** Real customers can browse the luxury storefront, manage persistent bags and wishlists, and complete verified Razorpay purchases backed by authoritative server-side pricing, inventory, and order records—without compromising the existing storefront's editorial design.

## v1 Requirements

Requirements for initial production release. Every requirement maps to a single roadmap phase.

### Foundation & Infrastructure

- [ ] **FOUND-01**: Backend Express 5 ESM app boots with Zod-validated environment config, `helmet`, strict CORS (`CLIENT_URL`), Pino structured logging, and centralized error handling
- [ ] **FOUND-02**: PostgreSQL 16 schema and Prisma 7 (`@prisma/adapter-pg`) migrations define users, refresh tokens, addresses, categories, products, variants, images, carts, wishlists, promos, orders, order items, and payment events
- [ ] **FOUND-03**: Idempotent database seed populates categories, luxury products/variants matching existing storefront items, and a configurable admin user
- [ ] **FOUND-04**: `GET /api/health` verifies live PostgreSQL connectivity and returns service readiness status

### Storefront Hardening & Quality

- [ ] **UI-01**: Top-level React `ErrorBoundary` catches runtime rendering errors gracefully without crashing the storefront shell
- [ ] **UI-02**: `ThemeContext` handles restricted `localStorage` access safely and memoizes its context value; `PromotionalBanner` and `CategoryShowcase` migrate hardcoded colors to semantic design tokens
- [ ] **UI-03**: `useOverlayBehavior` enforces `Tab`/`Shift+Tab` focus trapping and reference-counted `document.body` scroll locking across sequential drawer/modal transitions; desktop mega-menu closes on `Escape` and focus-out
- [ ] **UI-04**: Routes use `React.lazy()` code splitting, `/design-system` is gated to dev mode, unused starter assets/`gsap`/dead files are cleaned up, and unknown `/collections/:slug` renders a clear empty/not-found state
- [ ] **UI-05**: Automated Vitest test harnesses run cleanly in both `backend/` (with Supertest) and `frontend/` (with React Testing Library)

### Authentication & Accounts

- [ ] **AUTH-01**: User can register with name, email, and password (hashed with Argon2) and receive an authenticated session
- [ ] **AUTH-02**: User can log in with email and password and stay signed in across reloads via short-lived JWT access token + rotated `HttpOnly` refresh cookie
- [ ] **AUTH-03**: User can log out from any page, revoking the active refresh token family server-side
- [ ] **AUTH-04**: User can request/complete a password reset flow and view or update their account profile
- [ ] **AUTH-05**: Backend enforces role-based access control (`CUSTOMER`, `ADMIN`) and rate limiting across auth and protected routes

### Catalog, Variants & Product Detail

- [ ] **CAT-01**: Public catalog API (`GET /api/products`, `GET /api/categories`) supports category filtering, keyword search, sorting, and pagination
- [ ] **CAT-02**: Product detail API (`GET /api/products/:slug`) returns product metadata, ordered multi-image gallery, and per-variant attributes (size/color/finish), SKU, `pricePaise`, and live `stock`
- [ ] **CAT-03**: Home sections, `CollectionPreviewPage`, and `SearchOverlay` consume live `/api` catalog/category endpoints with loading skeletons and error recovery while preserving existing visual design
- [ ] **CAT-04**: Customer can view `/products/:slug` Product Detail Page with multi-image gallery, variant selector, live stock status, and variant-aware Add to Bag / Wishlist actions

### Cart & Wishlist

- [ ] **CART-01**: Guest customer cart (`variantId`, `quantity`) and wishlist persist across browser reloads in `localStorage` with integer quantity validation
- [ ] **CART-02**: Authenticated customer cart and wishlist persist in PostgreSQL via `/api/cart` and `/api/wishlist`
- [ ] **CART-03**: Logging in or registering automatically merges guest `localStorage` cart and wishlist into the user's DB account, capping merged quantities at available variant stock
- [ ] **CART-04**: Cart drawer enforces available variant stock limits, computes line-item subtotals in integer paise (`formatINR`), and displays free-shipping progress (`500000` paise / ₹5,000)

### Checkout, Payments & Orders

- [ ] **ORD-01**: Authenticated customer can create, edit, and select saved shipping addresses during checkout
- [ ] **ORD-02**: Customer can apply a promo/coupon code validated server-side against active status, expiry date, minimum order amount, and usage limits
- [ ] **ORD-03**: Checkout computes subtotal, promo discount, shipping fee, and `totalPaise` exclusively from PostgreSQL variant prices and creates a Razorpay order server-side
- [ ] **ORD-04**: Backend verifies Razorpay `razorpay_signature` (`crypto.timingSafeEqual`) and raw-body webhooks idempotently inside a database transaction, atomically decrementing variant stock and creating immutable `OrderItem` snapshots
- [ ] **ORD-05**: Authenticated customer can view order confirmation, order history (`/orders`), and order detail status (`Pending` → `Paid` → `Processing` → `Shipped` → `Delivered` / `Cancelled`)

### Admin Dashboard

- [ ] **ADMIN-01**: Admin-only `/admin` dashboard displays revenue totals, order volume, status breakdown, and low-stock variant alerts
- [ ] **ADMIN-02**: Admin can create, edit, archive, and manage categories, products, variants (SKU, `pricePaise`, `stock`), and image URLs
- [ ] **ADMIN-03**: Admin can inspect customer orders and transition fulfillment statuses with validated workflow rules
- [ ] **ADMIN-04**: Admin can view customer directory metrics (order count, total spend) and create, edit, or deactivate promo/coupon codes

## v2 Requirements

Deferred to post-v1 releases. Tracked for future milestones.

- **MEDIA-01**: Direct image upload from Admin Dashboard to S3 or Cloudinary with automatic responsive image variants
- **NOTF-01**: Transactional email delivery (order confirmation, shipping updates, password reset links) via Resend/SES
- **REVW-01**: Verified-buyer product reviews and ratings on Product Detail Pages
- **PERF-01**: Redis read-through caching for catalog queries and distributed rate limiting

## Out of Scope

| Feature | Reason |
|---------|--------|
| Anonymous guest checkout without login | Orders require verified account ownership, saved addresses, and reliable refund/history attribution; guest cart merge keeps browsing frictionless |
| Multi-currency / Stripe / PayPal | v1 standardizes on `INR` integer paise (`formatINR`) and Razorpay per `backend/.env.example` and `frontend/src/utils/currency.js` |
| Multi-vendor marketplace / seller portals | Single-brand luxury atelier storefront and admin operations only |
| Real-time chat support | Concierge contact form handles inquiries without WebSocket chat complexity |

## Traceability

Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FOUND-01 | Phase 1 | Pending |
| FOUND-02 | Phase 1 | Pending |
| FOUND-03 | Phase 1 | Pending |
| FOUND-04 | Phase 1 | Pending |
| UI-01 | Phase 2 | Pending |
| UI-02 | Phase 2 | Pending |
| UI-03 | Phase 2 | Pending |
| UI-04 | Phase 2 | Pending |
| UI-05 | Phase 2 | Pending |
| AUTH-01 | Phase 3 | Pending |
| AUTH-02 | Phase 3 | Pending |
| AUTH-03 | Phase 3 | Pending |
| AUTH-04 | Phase 3 | Pending |
| AUTH-05 | Phase 3 | Pending |
| CAT-01 | Phase 4 | Pending |
| CAT-02 | Phase 4 | Pending |
| CAT-03 | Phase 4 | Pending |
| CAT-04 | Phase 4 | Pending |
| CART-01 | Phase 5 | Pending |
| CART-02 | Phase 5 | Pending |
| CART-03 | Phase 5 | Pending |
| CART-04 | Phase 5 | Pending |
| ORD-01 | Phase 6 | Pending |
| ORD-02 | Phase 6 | Pending |
| ORD-03 | Phase 6 | Pending |
| ORD-04 | Phase 6 | Pending |
| ORD-05 | Phase 6 | Pending |
| ADMIN-01 | Phase 7 | Pending |
| ADMIN-02 | Phase 7 | Pending |
| ADMIN-03 | Phase 7 | Pending |
| ADMIN-04 | Phase 7 | Pending |

**Coverage:**
- v1 requirements: 31 total
- Mapped to phases: 31
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-06*
*Last updated: 2026-12-06 after initial definition*
