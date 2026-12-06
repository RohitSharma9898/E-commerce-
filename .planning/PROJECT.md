# Thrive Cart — Luxury E-Commerce Platform

## What This Is

Thrive Cart is a full-stack luxury e-commerce platform built on top of an existing React 19 + Vite + Tailwind CSS v4 editorial storefront (`frontend/`). It pairs the curated atelier storefront experience with a production-ready Node.js, Express, Prisma, and PostgreSQL 16 backend supporting customer authentication, persistent product/variant catalog management, cart and wishlist synchronization, Razorpay checkout, order lifecycle tracking, and an admin operations dashboard.

## Core Value

Real customers can browse the luxury storefront, manage persistent bags and wishlists, and complete verified Razorpay purchases backed by authoritative server-side pricing, inventory, and order records—without compromising the existing storefront's editorial design.

## Requirements

### Validated

<!-- Shipped and confirmed in existing codebase (`.planning/codebase/`). -->

- ✓ Responsive editorial storefront shell (`SiteLayout`, sticky scroll-reactive `Navbar` with mega-menu, `Footer`, `PageTransition`) — existing (`frontend/src/components/layout/`, `frontend/src/motion/`)
- ✓ Semantic design-token system and light/dark/system theme switching with pre-paint hydration (`tokens.css`, `index.css`, `ThemeContext`) — existing (`frontend/src/styles/tokens.css`, `frontend/src/context/ThemeContext.jsx`)
- ✓ Home landing showcase (hero, category showcase, editorial collection, featured products, promotional banner, newsletter form) — existing (`frontend/src/features/home/`)
- ✓ Collection browsing and category filtering routes (`/collections`, `/collections/:categorySlug`), About, Contact, and 404 pages — existing (`frontend/src/features/catalog/`, `frontend/src/features/info/`)
- ✓ Storefront UI primitives (`Button`, `Badge`, `Input`, `Modal`, `Drawer`, `Skeleton`, `RevealSection`, `ToastProvider`) and `ProductCard` with integer paise `formatINR` formatting — existing (`frontend/src/components/ui/`, `frontend/src/components/commerce/ProductCard.jsx`, `frontend/src/utils/currency.js`)
- ✓ Client-side search modal (`SearchOverlay`), slide-over bag drawer (`CartPlaceholderDrawer`), and wishlist drawer (`WishlistDrawer`) driven by `StorefrontContext` — existing (`frontend/src/components/layout/`, `frontend/src/context/StorefrontContext.jsx`)
- ✓ Local PostgreSQL 16 Docker Compose service (`thrive_cart_postgres`) and Vite `/api` dev proxy to `http://localhost:5000` — existing (`docker-compose.yml`, `frontend/vite.config.js`)

### Active

<!-- Current v1 scope to build progressively across phases. -->

- [ ] Node.js + Express + Prisma (JavaScript ESM) backend foundation with PostgreSQL 16 schema, migrations, seed data, structured logging, health checks, and security middleware (`helmet`, strict CORS, rate limiting, validation)
- [ ] Hardening & cleanup of existing frontend foundations (error boundary, `ThemeContext` storage guard & memoization, overlay focus trapping & ref-counted body scroll-lock, `/design-system` dev gating, route code-splitting, orphaned starter asset cleanup)
- [ ] JWT authentication system (access + HttpOnly refresh cookie rotation, registration, login, logout, password reset/profile, RBAC for `CUSTOMER` and `ADMIN`)
- [ ] Product & category catalog API with variants (size/color/finish, per-variant SKU and stock), multiple product images (URLs/local assets), server-side search/filter/pagination, and Product Detail Page (`/products/:slug`)
- [ ] Persistent cart and wishlist (guest `localStorage` persistence, automatic DB merge on login/signup, server-side stock checks)
- [ ] Promo/coupon code validation, shipping address management, and authoritative server-side order pricing (`pricePaise` lookup, atomic inventory reservation/decrement)
- [ ] Razorpay checkout integration (server-side Razorpay order creation, client Razorpay modal, `razorpay_signature` verification, idempotent Razorpay webhook handling)
- [ ] Customer order history, order detail view, and status tracking (`Pending` → `Paid` → `Processing` → `Shipped` → `Delivered` / `Cancelled`)
- [ ] Admin dashboard (`/admin`) with product & category CRUD + stock management, order fulfillment & status transitions, sales & low-stock overview metrics, customer management, and promo/coupon management
- [ ] Automated backend & frontend test suite (unit, API integration, and critical e-commerce flow verification)

### Out of Scope

- Cloud object storage / direct S3/Cloudinary upload pipeline — v1 supports curated image URLs and local/static assets; direct cloud uploads can be added in v2 without schema breakage
- Anonymous guest checkout without login — customers browse and build a cart as guests (`localStorage`), then authenticate to merge their cart and complete Razorpay checkout so every order ties to a verified account
- Multi-currency / international payment gateways (Stripe, PayPal) — v1 standardizes on `INR` integer paise (`formatINR`) and Razorpay per `backend/.env.example` and `frontend/src/utils/currency.js`
- Multi-vendor marketplace / seller portals — single-brand luxury storefront and admin operations only
- Real-time chat support or push notifications — concierge contact form persists inquiries to backend/notifications; real-time chat deferred to v2+

## Context

- **Source of truth:** Existing `.planning/codebase/` analysis (`STACK.md`, `ARCHITECTURE.md`, `STRUCTURE.md`, `CONVENTIONS.md`, `TESTING.md`, `INTEGRATIONS.md`, `CONCERNS.md`).
- **Frontend state:** `frontend/` is a complete React `^19.3.1` + Vite `^8.4.0` + React Router `^8.5.3` + Tailwind CSS `^4.3.5` + Motion `^14.14.0` SPA. All catalog data (`frontend/src/data/catalog.js`) is currently static (8 featured products, 4 categories), cart/wishlist state is volatile in-memory React state, and checkout/newsletter/contact forms are simulated with timers/toasts.
- **Backend & infra state:** `docker-compose.yml` provisions PostgreSQL `16-alpine` (`thrive_cart_postgres`), and `backend/.env.example` already specifies environment contracts for `PORT=5000`, `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `RAZORPAY_*` keys, while `backend/` has no application code yet.
- **Known codebase issues to resolve progressively (`CONCERNS.md`):** Uncaught `localStorage.getItem` in `ThemeContext.jsx`, stale closure & missing quantity guards in `StorefrontContext.jsx`, body scroll-lock race condition across `SearchOverlay` / `WishlistDrawer` / `CartPlaceholderDrawer`, missing keyboard `Escape`/focus-out handling on the desktop mega-menu, `527.80 kB` unsplit bundle warning, `/design-system` exposed in customer navigation, and zero automated tests.

## Constraints

- **Preserve existing storefront:** Keep the existing React storefront visual design, typography, token system, and user experience intact—enhance and wire it progressively without rebuilding existing UI from scratch.
- **Backend stack:** Node.js (`v24.18.0`) + Express + Prisma ORM using JavaScript ESM (`"type": "module"`) to align with the frontend's ESM JavaScript conventions (`CONVENTIONS.md`).
- **Database:** PostgreSQL 16 via `docker-compose.yml` and Prisma migrations.
- **Monetary precision:** Store and compute all prices, discounts, shipping thresholds, and totals as integer paise (`pricePaise`, `subtotalPaise`, `totalPaise`) end-to-end; never accept client-submitted prices during checkout.
- **Security:** Authoritative server-side price/stock validation, verified Razorpay HMAC signatures and idempotent webhooks, HttpOnly refresh token cookies, short-lived JWT access tokens, password hashing, `helmet`, strict CORS (`CLIENT_URL`), rate limiting, and schema validation.
- **Phased discipline:** Work phase by phase, preserve existing work, and verify tests/builds/contracts before advancing.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Node.js + Express + Prisma (JavaScript ESM) | Matches frontend ESM JS ecosystem, provides strong PostgreSQL migrations/relations via Prisma without adding a separate TS build pipeline | — Pending |
| Guest `localStorage` cart + DB merge on login; login required for checkout | Preserves frictionless luxury browsing while ensuring authenticated order ownership, saved addresses, and reliable checkout state | — Pending |
| Product variants (size/color/finish) with per-variant SKU/stock + multi-image URLs/assets | Supports real luxury catalog needs (finishes/sizes, accurate inventory per SKU, multi-angle product galleries) without blocking v1 on cloud storage infra | — Pending |
| Full v1 Admin Dashboard (Catalog/Stock, Orders/Fulfillment, Metrics, Customers & Promos) | Enables real store operations from day one including inventory alerts, fulfillment tracking, and promotional campaigns | — Pending |
| Integer paise (`pricePaise`) across DB, API, and UI | Prevents floating-point rounding drift and matches existing `frontend/src/utils/currency.js` and `catalog.js` conventions | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-06 after initialization*
