# Phase 1: Backend & PostgreSQL Foundation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-06
**Phase:** 1-Backend & PostgreSQL Foundation
**Areas discussed:** API Response & Error Contract, Seed Data & Storefront Continuity, Database Test Isolation Strategy, Dev Workflow & Env Bootstrap

---

## API Response & Error Contract

| Option | Description | Selected |
|--------|-------------|----------|
| Standard JSON envelope | `{ success: true, data, meta? }` and `{ success: false, error: { code, message, details? } }` | ✓ |
| Direct resource JSON | `{ user, items }` on success with `{ error: { code, message, details } }` on failures | |
| RFC 7807 Problem Details | Problem Details for errors + direct JSON on success | |

| Option | Description | Selected |
|--------|-------------|----------|
| Field-keyed map + list | `details: [{ field: 'email', message: '...' }]` with HTTP 400/422 `VALIDATION_ERROR` | ✓ |
| Flat string message only | First Zod error message only | |
| Raw Zod flatten() output | `{ fieldErrors, formErrors }` | |

| Option | Description | Selected |
|--------|-------------|----------|
| Correlation header + Pino | Include `X-Request-Id` on every response + log in Pino, hide stack traces in production | ✓ |
| Minimal error payload | No `requestId` header | |

**User's choice:** Standard JSON envelope, structured field-level validation details, and `X-Request-Id` tracing with redacted production errors.
**Notes:** Consistent API envelope simplifies frontend client error handling in Phases 3–7.

---

## Seed Data & Storefront Continuity

| Option | Description | Selected |
|--------|-------------|----------|
| Full catalog.js parity + variants + promos | Seed all 4 categories and 8 `catalog.js` products with 2–3 variants & stock each, plus 1–2 promo codes | ✓ |
| Minimal 8 single-variant products | 4 categories and 8 single-variant products only | |
| Minimal test fixtures | 1 category, 2 products | |

| Option | Description | Selected |
|--------|-------------|----------|
| Env-driven admin seeding | Seed admin from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (skip in prod if unset, dev fallback only in development) | ✓ |
| Dedicated CLI script only | No admin in `seed.js` | |
| Fixed dev admin unconditionally | Hardcoded dev admin always seeded | |

| Option | Description | Selected |
|--------|-------------|----------|
| Storefront editorial asset paths | Reference existing storefront editorial assets so visuals render seamlessly in Phase 4 | ✓ |
| Placeholder external URLs | Dummy external URLs only | |

**User's choice:** Full `catalog.js` parity with realistic variants and promos, env-driven admin seeding, and editorial asset continuity.
**Notes:** Ensures seamless transition when Phase 4 replaces static catalog imports.

---

## Database Test Isolation Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Hybrid unit + DB integration | Fast mocked Prisma unit tests + real PostgreSQL integration tests via `DATABASE_URL_TEST` | ✓ |
| Mocked Prisma only | All tests mock Prisma | |
| Real PostgreSQL only | All tests require running Docker Postgres | |

| Option | Description | Selected |
|--------|-------------|----------|
| Separate test DB/schema | Dedicated `thrive_cart_test` DB/schema truncated cleanly between suites | ✓ |
| Transaction rollback wrapper | Wrap each test in rolled-back transaction | |
| Shared development DB | Run tests directly on dev DB | |

| Option | Description | Selected |
|--------|-------------|----------|
| Soft-delete/archive + immutable OrderItem snapshots | `isActive`/`archivedAt` on catalog & promos, immutable snapshots on `OrderItem` | ✓ |
| Hard deletes everywhere | SQL `CASCADE` deletes everywhere | |

**User's choice:** Hybrid test strategy, separate test DB/schema isolation, and soft-delete catalog + immutable `OrderItem` snapshots.
**Notes:** Protects historical order integrity when admins edit or archive products later.

---

## Dev Workflow & Env Bootstrap

| Option | Description | Selected |
|--------|-------------|----------|
| `backend/package.json` scripts + `.env.example` | Clean scripts (`dev`, `start`, `test`, `db:generate`, `db:migrate`, `db:seed`) without touching root `package-lock.json` | ✓ |
| Root monorepo workspaces | Root `package.json` coordinating frontend + backend | |
| Minimal backend scripts | `dev` and `test` only | |

| Option | Description | Selected |
|--------|-------------|----------|
| Readiness payload with DB status | `{ status: 'ok' \| 'degraded', db: 'up' \| 'down', uptimeSeconds, timestamp }` (200 / 503, no secret leakage) | ✓ |
| Minimal `{ status: 'ok' }` | Basic liveness JSON only | |
| Detailed diagnostics | Node version, memory, Prisma stats | |

| Option | Description | Selected |
|--------|-------------|----------|
| Phased strict Zod env validation | Fail fast on core vars (`DATABASE_URL`, `JWT_*`, `CLIENT_URL`), allow Razorpay vars optional until Phase 6 or prod | ✓ |
| All env vars strictly required from Phase 1 | Require Razorpay secrets immediately | |

**User's choice:** Self-contained `backend/package.json` scripts, DB-aware `/api/health` readiness response, and phased strict Zod env validation.
**Notes:** Allows Phase 1–5 development and testing before Razorpay sandbox credentials are needed.

---

## the agent's Discretion

Exact Prisma model field naming conventions, `400` vs `422` validation status choice, Pino log redaction paths, and Vitest config layout inside `backend/`.

## Deferred Ideas

None — discussion stayed within Phase 1 scope.
