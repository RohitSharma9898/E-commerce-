# Roadmap: Thrive Cart

## Overview

Thrive Cart evolves from a static React 19 + Vite 8 luxury storefront into a production-ready full-stack e-commerce platform in seven progressive, verified phases. We start by building the Node.js + Express 5 + Prisma 7 + PostgreSQL 16 backend foundation and hardening the existing frontend shell, then layer in JWT authentication, live catalog/variant APIs with a Product Detail Page, persistent cart/wishlist synchronization with guest merge, Razorpay checkout with atomic inventory & order tracking, and finally the Admin Operations Dashboard.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Backend & PostgreSQL Foundation** - Express 5 ESM API server, Zod env validation, Prisma 7 PostgreSQL schema & migrations, seed data, security middleware, and backend test harness
- [ ] **Phase 2: Storefront Hardening & Test Foundation** - Fix known frontend bugs from `CONCERNS.md`, add ErrorBoundary, overlay focus/scroll-lock fixes, route code-splitting, dead-code cleanup, and Vitest + RTL harness
- [ ] **Phase 3: Authentication, Security & Account Shell** - Argon2 + JWT access/HttpOnly refresh rotation, password reset, RBAC (`CUSTOMER`, `ADMIN`), rate limiting, and storefront-matched Login/Register/Account UI
- [ ] **Phase 4: Product Catalog, Variants & Product Detail Page** - Live catalog/category/search APIs with multi-variant SKUs & galleries, storefront API wiring, and `/products/:slug` Product Detail Page
- [ ] **Phase 5: Persistent Cart, Wishlist & Guest Merge** - Guest `localStorage` persistence, PostgreSQL `/api/cart` & `/api/wishlist` APIs, login cart/wishlist merge, and stock-aware drawers
- [ ] **Phase 6: Checkout, Promo Codes & Razorpay Orders** - Saved shipping addresses, server-side promo validation, Razorpay order creation, HMAC signature & raw-body webhook verification, atomic stock decrement, and customer order history
- [ ] **Phase 7: Admin Operations Dashboard & Final Verification** - Protected `/admin` dashboard (sales & low-stock metrics, product/category/variant CRUD, order fulfillment workflow, customer directory, promo management) and full-stack verification

## Phase Details

### Phase 1: Backend & PostgreSQL Foundation
**Goal**: Establish a secure, testable Node.js + Express 5 + Prisma 7 (JavaScript ESM) API backed by PostgreSQL 16 with complete core data models, migrations, idempotent seeding, and a health probe.
**Depends on**: Nothing (first phase)
**Requirements**: [FOUND-01, FOUND-02, FOUND-03, FOUND-04]
**Success Criteria** (what must be TRUE):
  1. Running Prisma migrations against PostgreSQL 16 (`docker-compose.yml`) creates all tables (`User`, `RefreshToken`, `Address`, `Category`, `Product`, `ProductVariant`, `ProductImage`, `Cart`, `CartItem`, `WishlistItem`, `PromoCode`, `Order`, `OrderItem`, `PaymentEvent`) cleanly
  2. Running the idempotent seed script populates the initial categories, luxury products/variants matching the existing storefront catalog, and an admin user without duplicating records on re-run
  3. `GET /api/health` returns HTTP 200 with verified PostgreSQL connectivity and Express security headers (`helmet`, strict CORS, Pino logging, Zod env validation)
  4. Backend Vitest + Supertest suite executes cleanly against `app.js`
**Plans**: TBD

### Phase 2: Storefront Hardening & Test Foundation
**Goal**: Resolve known frontend defects and tech debt in `frontend/` while preserving the exact visual design, and establish a passing Vitest + React Testing Library suite.
**Depends on**: Phase 1
**Requirements**: [UI-01, UI-02, UI-03, UI-04, UI-05]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. Top-level `ErrorBoundary` catches component exceptions gracefully, and `ThemeContext` operates without throwing when `localStorage` is blocked
  2. Opening/switching `SearchOverlay`, `WishlistDrawer`, and `CartPlaceholderDrawer` traps keyboard `Tab` focus inside active dialogs, closes the desktop mega-menu on `Escape`/focus-out, and never leaks `document.body` scroll lock
  3. `/design-system` is dev-only, unused starter files/`gsap` are removed, unknown `/collections/:slug` shows a helpful empty/not-found state, and `npm run build` splits routes via `React.lazy()` without oversized bundle warnings
  4. Frontend `npm run lint`, `npm run build`, and Vitest + RTL tests all pass
**Plans**: TBD

### Phase 3: Authentication, Security & Account Shell
**Goal**: Deliver production-grade customer and admin authentication (Argon2 + JWT access + rotated HttpOnly refresh cookies, RBAC, rate limiting) and integrate Login, Register, Password Reset, and Account views into the storefront.
**Depends on**: Phase 1, Phase 2
**Requirements**: [AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. User can register, log in, stay authenticated across page reloads via automatic refresh rotation (with single-flight refresh mutex on the frontend), and log out from any page with server-side token revocation
  2. User can request and complete a password reset flow and view/update profile details in `/account`
  3. Auth endpoints enforce strict Zod validation and rate limiting, and admin-protected routes reject unauthenticated or non-`ADMIN` requests with 401/403
  4. Login, Register, and Account pages match the existing luxury atelier typography, spacing, and dark/light tokens
**Plans**: TBD

### Phase 4: Product Catalog, Variants & Product Detail Page
**Goal**: Replace static catalog consumption with live paginated/searchable PostgreSQL catalog APIs supporting product variants and multi-image galleries, and launch the `/products/:slug` Product Detail Page.
**Depends on**: Phase 1, Phase 2
**Requirements**: [CAT-01, CAT-02, CAT-03, CAT-04]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. `GET /api/products`, `GET /api/products/:slug`, and `GET /api/categories` support category filtering, keyword search, sorting, pagination, multi-image arrays, and per-variant SKUs, `pricePaise`, and live `stock`
  2. Home featured products, `CollectionPreviewPage`, and `SearchOverlay` load live `/api` data with skeleton loading states and graceful error retry while preserving the exact storefront look
  3. Clicking any product card opens `/products/:slug` where customers can switch gallery images, select size/color/finish variants, inspect live stock status, and add the selected variant to bag or wishlist
**Plans**: TBD

### Phase 5: Persistent Cart, Wishlist & Guest Merge
**Goal**: Persist guest cart/wishlist locally, synchronize authenticated carts/wishlists with PostgreSQL, and automatically merge guest items into the customer's DB account upon login/registration.
**Depends on**: Phase 3, Phase 4
**Requirements**: [CART-01, CART-02, CART-03, CART-04]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. Guest bag items (`variantId`, `quantity`) and wishlist selections persist across browser reloads in `localStorage` with integer quantity guards
  2. Logged-in customers persist cart and wishlist items in PostgreSQL via `/api/cart` and `/api/wishlist` across sessions and devices
  3. Logging in or registering merges guest `localStorage` items into PostgreSQL automatically without duplicates and capped at available variant stock
  4. Cart drawer enforces live stock limits, calculates integer-paise line totals (`formatINR`), and displays free-shipping progress (`₹5,000` / `500000` paise)
**Plans**: TBD

### Phase 6: Checkout, Promo Codes & Razorpay Orders
**Goal**: Enable authenticated customers to manage shipping addresses, apply server-validated promo codes, pay via Razorpay with verified signatures and idempotent webhooks, and track their orders.
**Depends on**: Phase 5
**Requirements**: [ORD-01, ORD-02, ORD-03, ORD-04, ORD-05]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. Authenticated customer can add, edit, and select saved shipping addresses and preview/apply a valid promo code on `/checkout`
  2. Backend computes subtotal, promo discount, shipping, and `totalPaise` exclusively from PostgreSQL variant prices and creates a Razorpay order server-side
  3. Backend verifies Razorpay `razorpay_signature` (`timingSafeEqual`) and raw-body webhooks idempotently inside a PostgreSQL transaction, atomically decrementing variant stock, clearing the cart, and persisting immutable `OrderItem` snapshots
  4. Customer receives order confirmation and can inspect order history and line-item/fulfillment status (`Pending` → `Paid` → `Processing` → `Shipped` → `Delivered` / `Cancelled`) at `/orders` and `/orders/:id`
**Plans**: TBD

### Phase 7: Admin Operations Dashboard & Final Verification
**Goal**: Build the RBAC-protected `/admin` operations dashboard for catalog, inventory, orders, customers, and promo codes, and complete end-to-end full-stack verification.
**Depends on**: Phase 6
**Requirements**: [ADMIN-01, ADMIN-02, ADMIN-03, ADMIN-04]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. Admin users can access lazy-loaded `/admin` routes (non-admins blocked at both API and UI) to view sales revenue, order counts, status breakdown, and low-stock variant alerts
  2. Admin can create, edit, and archive categories, products, variants (SKU, `pricePaise`, `stock`), and image URLs, with changes reflected immediately on the storefront
  3. Admin can inspect any order and execute validated fulfillment status transitions (`Paid` → `Processing` → `Shipped` → `Delivered` / `Cancelled`)
  4. Admin can view customer summaries (order count, total spend) and create/edit/toggle promo codes, and all backend + frontend tests, lint, and production builds pass
**Plans**: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Backend & PostgreSQL Foundation | 0/TBD | Not started | - |
| 2. Storefront Hardening & Test Foundation | 0/TBD | Not started | - |
| 3. Authentication, Security & Account Shell | 0/TBD | Not started | - |
| 4. Product Catalog, Variants & Product Detail Page | 0/TBD | Not started | - |
| 5. Persistent Cart, Wishlist & Guest Merge | 0/TBD | Not started | - |
| 6. Checkout, Promo Codes & Razorpay Orders | 0/TBD | Not started | - |
| 7. Admin Operations Dashboard & Final Verification | 0/TBD | Not started | - |
