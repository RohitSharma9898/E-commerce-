# Phase 1: Backend & PostgreSQL Foundation - Context

**Gathered:** 2026-12-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish a secure, testable Node.js + Express 5 + Prisma 7 (JavaScript ESM) API backend in `backend/` backed by PostgreSQL 16 (`docker-compose.yml`), delivering the full core Prisma schema and migrations, an idempotent seed script aligned with the existing storefront catalog, security/logging/validation middleware, a live `/api/health` readiness endpoint, and a passing Vitest + Supertest test harness.

</domain>

<decisions>
## Implementation Decisions

### API Response & Error Contract
- **D-01:** Standardize all API responses on a consistent JSON envelope: `{ success: true, data, meta? }` on success and `{ success: false, error: { code, message, details? } }` on errors.
- **D-02:** Return Zod validation failures with HTTP `400`/`422` (`code: 'VALIDATION_ERROR'`) and structured field-level `details: [{ field, message }]` so the React frontend can map errors cleanly to form inputs.
- **D-03:** Attach an `X-Request-Id` correlation header to every response, log it in Pino structured logs, and strip internal error stack traces in production (`NODE_ENV === 'production'`).

### Seed Data & Storefront Continuity
- **D-04:** `backend/prisma/seed.js` must be idempotent and seed all 4 existing categories (`electronics`, `fashion`, `home-living`, `accessories`) and all 8 products from `frontend/src/data/catalog.js`, each with 2–3 realistic variants (size/color/finish, SKU, `pricePaise`, `stock`) plus 1–2 sample promo codes.
- **D-05:** Provision the initial `ADMIN` user via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` environment variables (skipping admin creation if unset in production, with a safe dev-only fallback only when `NODE_ENV === 'development'`).
- **D-06:** Seed `ProductImage` records using URLs/paths matching the existing storefront editorial assets so Phase 4 can swap `/api` catalog data in seamlessly without visual regressions.

### Database Test Isolation & Schema Integrity
- **D-07:** Use a hybrid test strategy with Vitest + Supertest: fast unit tests with mocked Prisma plus real PostgreSQL integration tests driven by `DATABASE_URL_TEST` (auto-skipped with a clear notice if test DB is unreachable).
- **D-08:** Isolate PostgreSQL integration tests in a separate test database/schema (e.g. `thrive_cart_test`) truncated cleanly between integration suites so dev data is never mutated.
- **D-09:** Enforce soft-delete/archival flags (`isActive` / `archivedAt`) on Catalog (`Category`, `Product`, `ProductVariant`) and `PromoCode` models plus immutable snapshot fields on `OrderItem`, reserving hard deletes for transient `CartItem`, `WishlistItem`, and `RefreshToken` rows.

### Dev Workflow & Env Bootstrap
- **D-10:** Define clean scripts inside `backend/package.json` (`dev`, `start`, `test`, `db:generate`, `db:migrate`, `db:seed`) and update `backend/.env.example` with optional `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, and `DATABASE_URL_TEST` keys without modifying the root `package-lock.json`.
- **D-11:** `GET /api/health` returns `{ status: 'ok' | 'degraded', db: 'up' | 'down', uptimeSeconds, timestamp }` (HTTP `200` when DB is reachable, `503` when unreachable) without leaking environment variables or stack versions.
- **D-12:** Zod startup env validation fails fast on core variables (`DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`), while allowing Razorpay secrets (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) to remain optional until `PAYMENT_PROVIDER === 'razorpay'` in Phase 6 or `NODE_ENV === 'production'`.

### the agent's Discretion
- Exact Prisma model field naming conventions (camelCase JS fields mapped via `@map` if needed or consistent Prisma naming), HTTP status nuances (`400` vs `422`), Pino redaction paths, and Vitest workspace/config layout inside `backend/`.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project & Requirements
- `.planning/PROJECT.md` — Core constraints (Node ESM, integer paise `pricePaise`, preserve storefront design)
- `.planning/REQUIREMENTS.md` — `FOUND-01` through `FOUND-04` acceptance scope
- `.planning/ROADMAP.md` — Phase 1 goal and success criteria

### Codebase & Infrastructure Truth
- `.planning/codebase/STACK.md` — Runtime (`Node v24.18.0`), existing PostgreSQL 16 Docker config
- `.planning/codebase/ARCHITECTURE.md` — Existing provider/proxy architecture (`/api` -> `:5000`)
- `.planning/codebase/INTEGRATIONS.md` — Env var templates (`.env.example`, `backend/.env.example`, `frontend/.env.example`)
- `docker-compose.yml` — PostgreSQL 16 container definition (`thrive_cart_postgres`)
- `backend/.env.example` — Canonical backend environment variable contract
- `frontend/src/data/catalog.js` — Existing 4 categories and 8 featured luxury products to mirror in `seed.js`

### Domain Research
- `.planning/research/STACK.md` — Express 5, Prisma 7 (`prisma.config.js`, `@prisma/adapter-pg`), Zod 4, Pino, Vitest + Supertest
- `.planning/research/PITFALLS.md` — Prisma 7 driver adapter + Node ESM `.js` import pitfalls

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `docker-compose.yml`: Already defines `thrive_cart_postgres` (`postgres:16-alpine`) with healthcheck and persistent volume `thrive_cart_pgdata`.
- `backend/.env.example`: Already declares `NODE_ENV`, `PORT`, `CLIENT_URL`, `DATABASE_URL`, `JWT_*`, `PAYMENT_PROVIDER`, `RAZORPAY_*`.
- `frontend/src/data/catalog.js`: Source of exact slugs, titles, categories, integer paise prices (`pricePaise`, `compareAtPaise`), badges, and editorial SVG asset imports to mirror in `backend/prisma/seed.js`.

### Established Patterns
- ESM everywhere (`"type": "module"` in `frontend/package.json`; backend follows native Node ESM with explicit `.js` relative imports).
- Monetary precision in integer paise (`pricePaise`, `compareAtPaise`) per `frontend/src/utils/currency.js`.

### Integration Points
- `frontend/vite.config.js`: Already proxies `/api` requests to `http://localhost:5000`.
- `backend/` directory currently holds only `backend/.env.example`.

</code_context>

<specifics>
## Specific Ideas

- Separate `backend/src/app.js` (Express app factory) from `backend/src/server.js` (HTTP listener + graceful shutdown) so Supertest can test Express routes without binding ports.
- Configure Prisma 7 with `backend/prisma.config.js`, explicit `output = "../src/generated/prisma"` in `schema.prisma`, and `@prisma/adapter-pg` + `pg.Pool`.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within Phase 1 scope.

</deferred>

---

*Phase: 01-backend-postgresql-foundation*
*Context gathered: 2026-12-06*
