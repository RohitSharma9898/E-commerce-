# Project Research Summary

**Project:** Thrive Cart — Luxury E-Commerce Platform
**Domain:** Full-Stack Luxury E-Commerce (Node.js + Express 5 + Prisma 7 + PostgreSQL 16 + Razorpay + React 19/Vite 8)
**Researched:** 2026-12-06
**Confidence:** HIGH

## Executive Summary

Thrive Cart already has a cohesive React 19 + Vite 8 + Tailwind CSS v4 editorial storefront (`frontend/`) and a PostgreSQL 16 Docker Compose service (`docker-compose.yml`), but zero backend runtime, persistence, authentication, checkout, or automated tests. Experts build this class of platform as a modular layered Express monolith backed by PostgreSQL transactions, integer-paise currency arithmetic, and strict server-authoritative pricing and inventory control—while preserving the existing editorial storefront UI and upgrading it progressively behind clean API service boundaries.

The recommended approach pairs **Express 5 + Prisma 7 (JavaScript ESM) + `@prisma/adapter-pg`** with **Zod 4** request validation, **JWT access tokens + rotated HttpOnly refresh cookies**, and **Razorpay** server-side order creation with HMAC signature and raw-body webhook verification. Before wiring full-stack features into the frontend, an early hardening pass should resolve known client defects documented in `.planning/codebase/CONCERNS.md` (overlay focus/scroll-lock races, `ThemeContext` storage safety, `StorefrontContext` guards, `/design-system` dev-gating, and route code-splitting) and establish the Vitest test harness for both `backend/` and `frontend/`.

The biggest domain risks are (1) client-side price tampering or double-decrementing inventory between Razorpay client callbacks and webhooks, (2) Prisma 7 / Node ESM configuration mismatches (`prisma.config.js`, `@prisma/adapter-pg`, explicit `.js` relative imports), and (3) concurrent auth refresh-token races or RBAC leaks on admin endpoints. Every phase is ordered to eliminate those risks upfront and verify each vertical capability before advancing.

## Key Findings

### Recommended Stack
See [STACK.md](file:///c:/Users/Shweta/Desktop/E-commerce-/.planning/research/STACK.md).

- **Backend API:** Node.js `24.18.0` (ESM), Express `^5.3.0`, Zod `^4.6.7`, Helmet, CORS (`CLIENT_URL`), `express-rate-limit`, `cookie-parser`, Pino structured logging.
- **Database & ORM:** PostgreSQL `16-alpine` (`docker-compose.yml`), Prisma `^7.10.1` + `@prisma/client` + `@prisma/adapter-pg` + `pg` (`prisma.config.js` + explicit client output).
- **Auth & Payments:** `jsonwebtoken`, `argon2`, `razorpay` `^2.9.8` (server-side order creation, `timingSafeEqual` HMAC verification, idempotent webhook handler).
- **Testing:** `vitest` + `supertest` (`backend/`) and `vitest` + `jsdom` + `@testing-library/react` (`frontend/`).

### Expected Features
See [FEATURES.md](file:///c:/Users/Shweta/Desktop/E-commerce-/.planning/research/FEATURES.md).

- **Table stakes:** Persistent catalog & categories API, Product Detail Page (`/products/:slug`) with variants & multi-image gallery, customer auth (register/login/refresh/logout/password reset), persistent guest-to-DB cart & wishlist, saved shipping addresses, Razorpay checkout + verification, customer order tracking, admin catalog/stock CRUD, and admin order fulfillment.
- **Differentiators in v1:** Promo/coupon code engine, admin sales & low-stock metrics dashboard, customer management, and atomic inventory safety.
- **Deferred (v2+):** Direct S3/Cloudinary media upload, transactional email service integration, reviews, multi-currency.

### Architecture Approach
See [ARCHITECTURE.md](file:///c:/Users/Shweta/Desktop/E-commerce-/.planning/research/ARCHITECTURE.md).

1. **Layered Backend (`backend/src/`):** `routes` → `validators` (Zod) → `middleware` (auth/RBAC/rate-limit) → `controllers` → `services` (Prisma transactions) → `config` (`app.js` separated from `server.js` for clean Supertest execution).
2. **Progressive Frontend Integration (`frontend/src/`):** Preserve existing visual components and CSS tokens (`tokens.css`); add a centralized `api` client with refresh-token mutex, lazy-load new customer account, PDP, checkout, orders, and `/admin/*` routes.

### Critical Pitfalls
See [PITFALLS.md](file:///c:/Users/Shweta/Desktop/E-commerce-/.planning/research/PITFALLS.md).

1. **Double-capture / webhook race:** Guard `PENDING -> PAID` transition and stock decrement atomically inside `prisma.$transaction` with unique payment/order constraints.
2. **Prisma 7 & Node ESM breaks:** Configure `prisma.config.js`, `@prisma/adapter-pg`, explicit generated client output, and `.js` extensions on all local imports.
3. **Raw-body webhook failure:** Mount `express.raw({ type: 'application/json' })` on `/api/webhooks/razorpay` before `express.json()`.
4. **Frontend scroll-lock & bundle bloat:** Fix `useOverlayBehavior` ref-counting/focus-trap and split routes with `React.lazy()` before adding checkout/admin views.

## Implications for Roadmap

1. **Phase 1: Backend & PostgreSQL Foundation** — Express 5 ESM app factory, Zod env config, Prisma 7 + `@prisma/adapter-pg` full core schema & migrations, idempotent seed from `catalog.js`, `/api/health`, security middleware, and backend Vitest + Supertest harness.
2. **Phase 2: Storefront Hardening & Test Foundation** — Fix `CONCERNS.md` client bugs (`ThemeContext`, `StorefrontContext`, `useOverlayBehavior` focus trap & scroll-lock counter, `Navbar` Escape/focus-out, `ContactPage` timer cleanup, `CollectionPreviewPage` unknown slug), dev-gate `/design-system`, remove dead starter files/`gsap`, add `ErrorBoundary`, route `React.lazy()`, and frontend Vitest + RTL suite.
3. **Phase 3: Authentication, Security & Account Shell** — JWT access + HttpOnly refresh cookie rotation, register/login/logout/password-reset/profile APIs, RBAC (`CUSTOMER`, `ADMIN`), frontend auth state + refresh mutex, and storefront-matched Login/Register/Account pages.
4. **Phase 4: Product Catalog, Variants & Product Detail Page** — Catalog/Category/Search/Pagination APIs with multi-variant SKUs & multi-image galleries; wire `HomePage`, `CollectionPreviewPage`, `SearchOverlay` to live `/api`; build `/products/:slug` PDP with variant selector and stock awareness.
5. **Phase 5: Persistent Cart, Wishlist & Guest Merge** — Guest `localStorage` cart/wishlist persistence, `/api/cart` & `/api/wishlist` CRUD + `/api/cart/merge` on login, stock-capped quantity updates, and live drawer synchronization.
6. **Phase 6: Checkout, Promo Codes & Razorpay Orders** — Saved shipping addresses, promo code validation, authoritative server-side totals (`pricePaise`), atomic stock reservation/decrement, Razorpay order creation + HMAC signature & raw-body webhook verification, checkout UI, and customer order history/detail (`/orders`).
7. **Phase 7: Admin Operations Dashboard & Final Hardening** — Protected `/admin/*` workspace (sales & low-stock metrics, product/category/variant CRUD, order fulfillment status workflow, customer list, promo/coupon management), plus full end-to-end verification, security audit, and production build checks.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Verified against workspace Node 24 / React 19 / Vite 8 and current 2026 Express 5 / Prisma 7 / Razorpay / Vitest docs |
| Features | HIGH | Directly aligned with user scope and existing `frontend/` UI contracts |
| Architecture | HIGH | Grounded in `.planning/codebase/ARCHITECTURE.md` and `backend/.env.example` |
| Pitfalls | HIGH | Captures both codebase-specific `CONCERNS.md` bugs and Prisma 7 / Express 5 / Razorpay production traps |

---
*Research completed: 2026-12-06*
*Ready for roadmap: yes*
