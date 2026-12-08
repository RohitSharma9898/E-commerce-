# Phase 1: Backend & PostgreSQL Foundation - Research

**Researched:** 2026-12-06
**Domain:** Node.js 24 ESM + Express 5 + Prisma 7 (`@prisma/adapter-pg`) + PostgreSQL 16 + Vitest/Supertest
**Confidence:** HIGH (architecture & official APIs), MEDIUM-LOW on live registry/Docker execution inside sandbox (network & Docker socket blocked in sandbox; verified via official docs & web search)

## User Constraints

> Copied verbatim from `.planning/phases/01-backend-postgresql-foundation/01-CONTEXT.md` — planners MUST honor these locked decisions, discretion areas, and deferred boundaries.

### Implementation Decisions

#### API Response & Error Contract
- **D-01:** Standardize all API responses on a consistent JSON envelope: `{ success: true, data, meta? }` on success and `{ success: false, error: { code, message, details? } }` on errors.
- **D-02:** Return Zod validation failures with HTTP `400`/`422` (`code: 'VALIDATION_ERROR'`) and structured field-level `details: [{ field, message }]` so the React frontend can map errors cleanly to form inputs.
- **D-03:** Attach an `X-Request-Id` correlation header to every response, log it in Pino structured logs, and strip internal error stack traces in production (`NODE_ENV === 'production'`).

#### Seed Data & Storefront Continuity
- **D-04:** `backend/prisma/seed.js` must be idempotent and seed all 4 existing categories (`electronics`, `fashion`, `home-living`, `accessories`) and all 8 products from `frontend/src/data/catalog.js`, each with 2–3 realistic variants (size/color/finish, SKU, `pricePaise`, `stock`) plus 1–2 sample promo codes.
- **D-05:** Provision the initial `ADMIN` user via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` environment variables (skipping admin creation if unset in production, with a safe dev-only fallback only when `NODE_ENV === 'development'`).
- **D-06:** Seed `ProductImage` records using URLs/paths matching the existing storefront editorial assets so Phase 4 can swap `/api` catalog data in seamlessly without visual regressions.

#### Database Test Isolation & Schema Integrity
- **D-07:** Use a hybrid test strategy with Vitest + Supertest: fast unit tests with mocked Prisma plus real PostgreSQL integration tests driven by `DATABASE_URL_TEST` (auto-skipped with a clear notice if test DB is unreachable).
- **D-08:** Isolate PostgreSQL integration tests in a separate test database/schema (e.g. `thrive_cart_test`) truncated cleanly between integration suites so dev data is never mutated.
- **D-09:** Enforce soft-delete/archival flags (`isActive` / `archivedAt`) on Catalog (`Category`, `Product`, `ProductVariant`) and `PromoCode` models plus immutable snapshot fields on `OrderItem`, reserving hard deletes for transient `CartItem`, `WishlistItem`, and `RefreshToken` rows.

#### Dev Workflow & Env Bootstrap
- **D-10:** Define clean scripts inside `backend/package.json` (`dev`, `start`, `test`, `db:generate`, `db:migrate`, `db:seed`) and update `backend/.env.example` with optional `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, and `DATABASE_URL_TEST` keys without modifying the root `package-lock.json`.
- **D-11:** `GET /api/health` returns `{ status: 'ok' | 'degraded', db: 'up' | 'down', uptimeSeconds, timestamp }` (HTTP `200` when DB is reachable, `503` when unreachable) without leaking environment variables or stack versions.
- **D-12:** Zod startup env validation fails fast on core variables (`DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`), while allowing Razorpay secrets (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) to remain optional until `PAYMENT_PROVIDER === 'razorpay'` in Phase 6 or `NODE_ENV === 'production'`.

### the agent's Discretion
- Exact Prisma model field naming conventions (camelCase JS fields mapped via `@map` if needed or consistent Prisma naming), HTTP status nuances (`400` vs `422`), Pino redaction paths, and Vitest workspace/config layout inside `backend/`.

### Deferred Ideas
None — discussion stayed within Phase 1 scope.

---

## Project Constraints (from GEMINI.md)

Extracted from `GEMINI.md` and enforced alongside `01-CONTEXT.md`:
- **Preserve existing storefront:** Do not break or rebuild `frontend/` UI/tokens; Phase 1 work stays in `backend/` (plus `backend/.env.example`, `.gitignore` if needed for `backend/src/generated/prisma`, and optional root `.env` setup instructions).
- **Backend stack:** Node.js (`v24.18.0`) + Express + Prisma ORM using JavaScript ESM (`"type": "module"`). Never modify root `package-lock.json`.
- **Database:** PostgreSQL 16 via `docker-compose.yml` (`thrive_cart_postgres`) and Prisma migrations.
- **Monetary precision:** Store and compute all prices, discounts, shipping thresholds, and totals as integer paise (`pricePaise`, `compareAtPaise`, `unitPricePaise`, `lineTotalPaise`, `subtotalPaise`, `discountPaise`, `shippingPaise`, `totalPaise`, `minOrderPaise`, `maxDiscountPaise`) — PostgreSQL `Int` (`INTEGER`), never floating-point `Float` or `Decimal`.
- **Security:** `helmet`, strict CORS (`CLIENT_URL`), rate limiting (`express-rate-limit`), Zod schema validation, Pino log redaction, password hashing (`argon2`), and stripped stack traces in production.
- **Phased discipline:** Verify lint/tests/migrations/health probe before advancing.

---

## Summary

Phase 1 builds the greenfield `backend/` API service (`Node.js 24.18.0` ESM + `Express 5.3.x` + `Prisma 7.10.x` + `PostgreSQL 16`) that every subsequent phase (Auth, Catalog, Cart/Wishlist, Checkout/Razorpay, Admin) builds upon. Because `backend/` currently contains only `backend/.env.example` and `frontend/vite.config.js` already proxies `/api` to `http://localhost:5000`, getting the foundation boundaries right now prevents structural rewrites later.

Three ecosystem breaking changes from 2025–2026 directly shape how Phase 1 must be planned:
1. **Prisma 7 configuration & pure JS ESM generation:** Prisma 7 removes `url` from `prisma/schema.prisma`, requires `backend/prisma.config.js` (`defineConfig` + explicit `import 'dotenv/config'`), removes automatic seeding during `prisma migrate dev`, and requires passing a driver adapter (`@prisma/adapter-pg` + `pg.Pool`) to `new PrismaClient({ adapter })` [CITED: prisma.io]. Crucially, Prisma 7's newer `provider = "prisma-client"` emits `.ts` files that plain `node` cannot import without TypeScript transformation; keeping `provider = "prisma-client-js"` with `output = "../src/generated/prisma"` generates standard JavaScript compatible with pure Node 24 ESM (`"type": "module"`).
2. **Express 5 async routing & read-only `req.query`:** Express 5 forwards rejected promises from `async` route handlers directly to centralized error middleware (making `express-async-handler` obsolete), upgrades `path-to-regexp` to v8 (forbidding unnamed `*` wildcards like `app.use('*', ...)`), and makes `req.query` a read-only getter — so Zod validation middleware must write parsed outputs to `req.validated` (or `res.locals.validated`) instead of reassigning `req.query` [CITED: expressjs.com].
3. **Zod v4 error formatting:** Zod 4 deprecates `.format()` and `.flatten()` on `ZodError` in favor of `z.flattenError(err)` / `z.treeifyError(err)` and direct `err.issues` iteration for D-02's `details: [{ field, message }]` contract [CITED: zod.dev].

**Primary recommendation:** Split `backend/src/app.js` (pure Express 5 app factory accepting `{ prisma, env, logger }` or importing configured singletons) from `backend/src/server.js` (boot validation, `app.listen`, graceful `SIGTERM`/`SIGINT` closing HTTP server + `prisma.$disconnect()` + `pg.Pool.end()`), configure Prisma 7 with `prisma.config.js` + `prisma-client-js` + `@prisma/adapter-pg`, and isolate Vitest + Supertest integration tests behind a `DATABASE_URL_TEST` probe so `npm test` always passes fast unit tests and runs full DB integration tests whenever PostgreSQL is running.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Env validation & fail-fast config (`env.js`) | API / Backend | — | Validates runtime secrets/URLs before DB pool or HTTP listener starts |
| HTTP security headers, CORS, rate limit, `X-Request-Id`, logging | API / Backend | — | Cross-cutting Express 5 middleware wraps every route uniformly |
| Schema definition, migrations, constraints, transactions | Database / Storage | API / Backend | PostgreSQL 16 + Prisma 7 own relational integrity, uniqueness, and atomic stock/order schemas |
| Idempotent catalog & admin seeding (`seed.js`) | Database / Storage | API / Backend | CLI task executed via `prisma.config.js` (`npx prisma db seed`) using `prisma` + `argon2` |
| Health readiness probe (`GET /api/health`) | API / Backend | Database / Storage | Backend executes `SELECT 1` via Prisma/pool and translates connectivity into `200`/`503` JSON |
| Response envelope & error normalization (`D-01`, `D-02`, `D-03`) | API / Backend | — | Centralized response helpers + 4-arg Express error middleware guarantee consistent contracts |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `express` | `^5.3.0` | HTTP API framework | Current major line; native async error handling without wrapper boilerplate; `path-to-regexp` v8 [CITED: expressjs.com] `[ASSUMED]` |
| `prisma` (devDep) | `^7.10.0` | Schema, migrations, client generation | Prisma 7 line with `prisma.config.js` declarative config (`^7.10.x`, pin `<8.0.0` to avoid v8 RC drift) [CITED: prisma.io] `[ASSUMED]` |
| `@prisma/client` | `^7.10.0` | Generated ORM client runtime | Must match `prisma` CLI minor (`7.10.x`) [CITED: prisma.io] `[ASSUMED]` |
| `@prisma/adapter-pg` | `^7.10.0` | PostgreSQL driver adapter for Prisma 7 | Mandatory driver adapter for PostgreSQL in Prisma 7 [CITED: prisma.io] `[ASSUMED]` |
| `pg` | `^8.23.1` | Node PostgreSQL client & connection pool | Underlying `pg.Pool` passed to `PrismaPg` (`@prisma/adapter-pg`) [CITED: prisma.io] `[ASSUMED]` |
| `zod` | `^4.6.7` | Env and HTTP request validation | Fast schema validation with `z.flattenError` / `issues` path reporting [CITED: zod.dev] `[ASSUMED]` |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `helmet` | `^8.3.0` | Security HTTP headers | Mount first on Express app (`X-Content-Type-Options`, `X-Frame-Options`, HSTS, etc.) `[ASSUMED]` |
| `cors` | `^2.8.6` | Strict origin CORS policy | Restrict to `CLIENT_URL` with `credentials: true` for future HttpOnly cookies `[ASSUMED]` |
| `express-rate-limit` | `^8.7.5` | Request rate limiting | Global API baseline limiter in Phase 1; strict auth/checkout limiters in Phases 3 & 6 `[ASSUMED]` |
| `pino` | `^10.4.0` | Structured JSON logger | Application & error logging with built-in field redaction `[ASSUMED]` |
| `pino-http` | `^11.0.0` | Express request/response logger | Per-request child logger (`req.log`) + `X-Request-Id` generation (`genReqId`) `[ASSUMED]` |
| `argon2` | `^0.45.2` | Password hashing (for `seed.js` admin & Phase 3 auth) | OWASP-recommended PHC winner; required by `AUTH-01` and `D-05` `[ASSUMED]` |
| `cookie-parser` | `^1.4.7` | Cookie parsing middleware | Wire in `app.js` foundation for Phase 3 `HttpOnly` refresh cookies `[ASSUMED]` |
| `dotenv` | `^18.0.10` | `.env` loader | Required by `prisma.config.js` (`import 'dotenv/config'`) and local app boot [CITED: prisma.io] `[ASSUMED]` |

### Dev & Testing
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `vitest` | `^4.x` / `^5.1.2` | Unit & integration test runner | Native ESM support on Node 24 without experimental Jest flags [CITED: vitest.dev] `[ASSUMED]` |
| `supertest` | `^7.3.2` | HTTP assertions against `app.js` | Tests Express routes, headers, envelopes, and `/api/health` without binding ports `[ASSUMED]` |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `provider = "prisma-client-js"` | `provider = "prisma-client"` (Prisma 7 default) | `prisma-client` emits `.ts` files requiring `tsx` or `--experimental-transform-types` on enums; `prisma-client-js` with `output = "../src/generated/prisma"` runs natively in plain Node 24 ESM |
| `argon2` | `@node-rs/argon2` or `bcryptjs` | `bcryptjs` has zero native binaries (trivial Windows install) but `AUTH-01` specifies Argon2; `@node-rs/argon2` is a zero-`node-gyp` NAPI fallback if Windows prebuilds fail for `argon2` |
| `node --watch src/server.js` | `nodemon` | Node 24 ships stable `node --watch` natively, eliminating an extra devDependency |

**Installation (inside `backend/`):**
```powershell
cd backend
npm init -y
npm pkg set type="module"
npm install express@^5.3.0 @prisma/client@^7.10.0 @prisma/adapter-pg@^7.10.0 pg@^8.23.1 zod@^4.6.7 helmet@^8.3.0 cors@^2.8.6 express-rate-limit@^8.7.5 pino@^10.4.0 pino-http@^11.0.0 argon2@^0.45.2 cookie-parser@^1.4.7 dotenv@^18.0.10
npm install -D prisma@^7.10.0 vitest@^5.1.2 supertest@^7.3.2
```
*(Pin `@prisma/*` and `prisma` to `^7.10.0` / `<8.0.0` so `npm install` does not pull Prisma 8 RC/pre-release breaking changes.)*

---

## Package Legitimacy Audit

> **Sandbox note:** Outbound network access (`registry.npmjs.org`) and `pip install slopcheck` are blocked inside the current execution sandbox (`getaddrinfo ENOTFOUND registry.npmjs.org`). Therefore `slopcheck` and `npm view` could not be executed locally at research time. Per the Package Legitimacy Gate protocol, every recommended package below is tagged `[ASSUMED]` until `npm view` / `slopcheck` verification (or a `checkpoint:human-verify` gate) runs prior to `npm install` on the host machine. Versions and maintainers were cross-checked via `search_web` against `npmjs.com`, `prisma.io`, `expressjs.com`, `zod.dev`, and `vitest.dev`.

| Package | Registry | Age / Status | Source Repo | slopcheck | Disposition |
|---------|----------|--------------|-------------|-----------|-------------|
| `express` (`^5.3.0`) | npm | Mature (>14 yrs) | `github.com/expressjs/express` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `prisma` (`^7.10.0`) | npm | Mature (>6 yrs) | `github.com/prisma/prisma` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `@prisma/client` (`^7.10.0`) | npm | Mature (>6 yrs) | `github.com/prisma/prisma` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `@prisma/adapter-pg` (`^7.10.0`) | npm | Official Prisma monorepo | `github.com/prisma/prisma` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `pg` (`^8.23.1`) | npm | Mature (>14 yrs) | `github.com/brianc/node-postgres` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `zod` (`^4.6.7`) | npm | Mature (>5 yrs) | `github.com/colinhacks/zod` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `helmet` (`^8.3.0`) | npm | Mature (>12 yrs) | `github.com/helmetjs/helmet` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `cors` (`^2.8.6`) | npm | Mature (>12 yrs) | `github.com/expressjs/cors` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `express-rate-limit` (`^8.7.5`) | npm | Mature (>9 yrs) | `github.com/express-rate-limit/express-rate-limit` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `pino` (`^10.4.0`) | npm | Mature (>9 yrs) | `github.com/pinojs/pino` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `pino-http` (`^11.0.0`) | npm | Mature (>9 yrs) | `github.com/pinojs/pino-http` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `argon2` (`^0.45.2`) | npm | Mature (>8 yrs, native prebuilds) | `github.com/ranisalt/node-argon2` | Not run (offline sandbox) | `[ASSUMED]` — verify Windows prebuild / `scripts.postinstall` before install |
| `cookie-parser` (`^1.4.7`) | npm | Mature (>12 yrs) | `github.com/expressjs/cookie-parser` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `dotenv` (`^18.0.10`) | npm | Mature (>11 yrs) | `github.com/motdotla/dotenv` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `vitest` (`^5.1.2`) | npm | Mature (>4 yrs) | `github.com/vitest-dev/vitest` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |
| `supertest` (`^7.3.2`) | npm | Mature (>12 yrs) | `github.com/ladjs/supertest` | Not run (offline sandbox) | `[ASSUMED]` — gate before install |

**Packages removed due to slopcheck `[SLOP]` verdict:** none.
**Packages requiring pre-install verification on host:** all 16 above because `slopcheck` could not execute offline (`argon2` specifically has native prebuild/install scripts that should be checked on Windows Node 24).

---

## Architecture Patterns

### System Architecture Diagram

```text
HTTP Client / Vite Proxy (/api -> :5000) / Supertest
        │
        ▼
┌────────────────────────────────────────────────────────┐
│ Express 5 App Factory (backend/src/app.js)             │
│  1. helmet()                                           │
│  2. cors({ origin: CLIENT_URL, credentials: true })    │
│  3. pino-http (genReqId -> X-Request-Id header + log)  │
│  4. express.json({ limit: '100kb' }) + cookieParser()  │
│  5. global rateLimiter (/api/*)                        │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
              ┌───────────────────────────┐
              │ Route Dispatch (/api/...) │
              └─────────────┬─────────────┘
                            │
          ┌─────────────────┴─────────────────┐
          ▼                                   ▼
   GET /api/health                    Unmatched Route
   (SELECT 1 via Prisma)              (notFoundHandler)
          │                                   │
   ┌──────┴──────┐                            │
   ▼             ▼                            ▼
DB Up         DB Down                 AppError(404, 'NOT_FOUND')
200 OK        503 Service                    │
{ status:     Unavailable                    │
  'ok', ... } { status: 'degraded', ... }    │
                                             ▼
                            ┌────────────────────────────┐
                            │ Centralized Error Handler  │
                            │ - ZodError -> 400/422      │
                            │   VALIDATION_ERROR+details │
                            │ - AppError -> statusCode   │
                            │ - Unknown  -> 500 (no stack│
                            │   in NODE_ENV=production)  │
                            │ - X-Request-Id preserved   │
                            └────────────────────────────┘
```

### Recommended Project Structure

```text
backend/
├── .env.example                 # Updated with SEED_ADMIN_*, DATABASE_URL_TEST, PAYMENT_PROVIDER note
├── package.json                 # "type": "module", dev/start/test/db:* scripts
├── prisma.config.js             # Prisma 7 config (dotenv/config, schema, migrations, seed, env('DATABASE_URL'))
├── vitest.config.js             # Node environment, setupFiles, sequential integration handling
├── prisma/
│   ├── schema.prisma            # 14 PostgreSQL models + enums + explicit output = "../src/generated/prisma"
│   ├── migrations/              # Prisma migration SQL history
│   └── seed.js                  # Idempotent catalog (4 cats, 8 products, 2-3 variants each, promos, admin)
├── src/
│   ├── app.js                   # createApp({ prisma, env, logger }) — exported for server.js & Supertest
│   ├── server.js                # Loads env, connects DB, app.listen(PORT), graceful SIGINT/SIGTERM shutdown
│   ├── config/
│   │   ├── env.js               # Zod v4 startup env parser + validateEnv(rawEnv)
│   │   ├── db.js                # pg.Pool + PrismaPg adapter + PrismaClient singleton + checkDbHealth()
│   │   └── logger.js            # Pino instance with redaction + pino-http middleware factory
│   ├── generated/
│   │   └── prisma/              # Generated Prisma Client (gitignored; produced by `npm run db:generate`)
│   ├── middleware/
│   │   ├── validate.js          # Zod middleware writing req.validated = { body, params, query }
│   │   ├── rateLimiter.js       # Global API rate limiter (skipped or relaxed cleanly in unit tests)
│   │   ├── notFound.js          # Express 5-safe pathless 404 middleware
│   │   └── errorHandler.js      # Centralized error normalizer (D-01, D-02, D-03)
│   ├── routes/
│   │   ├── index.js             # Mounts /health (and future /auth, /products, /cart, /orders, /admin)
│   │   └── health.routes.js     # GET /api/health readiness probe (D-11)
│   └── utils/
│       ├── apiResponse.js       # sendSuccess(res, data, meta, status), AppError class
│       └── password.js          # argon2 hash/verify helpers (used by seed.js now, auth in Phase 3)
└── tests/
    ├── setup.js                 # Loads test defaults, ensures safe env before importing app
    ├── helpers/
    │   └── testDb.js            # Checks DATABASE_URL_TEST reachability, truncates tables cleanly
    ├── unit/
    │   ├── env.test.js          # Env Zod validation rules (core required, Razorpay conditional)
    │   ├── errorHandler.test.js # Envelope, Zod field details, stack stripping in prod
    │   └── validate.test.js     # Request body/params/query validation middleware
    └── integration/
        ├── health.test.js       # Supertest GET /api/health (mocked DB 200/503 + security/request-id headers)
        └── schema.seed.test.js  # Real PostgreSQL integration test (auto-skipped if DATABASE_URL_TEST unreachable)
```

### Pattern 1: Prisma 7 Pure JavaScript ESM Setup (`prisma.config.js` + `@prisma/adapter-pg`)
**What:** Prisma 7 removes `url` from `schema.prisma`, reads `DATABASE_URL` via `prisma.config.js`, requires explicit `output` in `generator client`, and mandates a driver adapter instance (`PrismaPg`) when constructing `PrismaClient` [CITED: prisma.io].
**When to use:** Always in `backend/` (both runtime `db.js` and `prisma/seed.js`).
**Example:**
```javascript
// backend/prisma.config.js
import 'dotenv/config'
import { defineConfig, env } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.js',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
})
```
```prisma
// backend/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}
```
```javascript
// backend/src/config/db.js
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/index.js'

export function createDbClient(connectionString) {
  const pool = new Pool({ connectionString })
  const adapter = new PrismaPg(pool)
  const prisma = new PrismaClient({ adapter })
  return { prisma, pool }
}
```
*Note on generated entry file:* After running `npx prisma generate` with `provider = "prisma-client-js"` and `output = "../src/generated/prisma"`, inspect `backend/src/generated/prisma/` to verify whether the ESM entry is `index.js` or `client.js` (Prisma's `prisma-client-js` emits `index.js`, whereas `prisma-client` emits `client.ts`).

### Pattern 2: Express 5 App Factory (`app.js`) vs Process Entry (`server.js`)
**What:** `createApp({ prisma, env, logger })` returns a configured Express 5 instance without calling `app.listen()`. `server.js` validates env, initializes DB, starts listening on `env.PORT`, and registers `SIGINT`/`SIGTERM` handlers.
**When to use:** Mandatory for clean Supertest testing without port collisions and dependency injection of mocked vs real `prisma` (`D-07`).

### Pattern 3: Express 5-Safe Request Validation & Centralized Error Envelope (`D-01`, `D-02`, `D-03`)
**What:** Express 5 makes `req.query` a read-only getter on `IncomingMessage`, so validation middleware must store parsed data in `req.validated` (e.g., `req.validated = { body, params, query }`) instead of overwriting `req.query`.
**Example:**
```javascript
// backend/src/middleware/validate.js
import { AppError } from '../utils/apiResponse.js'

export function validate(schemas) {
  return (req, _res, next) => {
    const validated = {}
    const details = []

    for (const part of ['params', 'query', 'body']) {
      if (!schemas[part]) continue
      const parsed = schemas[part].safeParse(req[part])
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const field = issue.path.length ? issue.path.join('.') : part
          details.push({ field, message: issue.message })
        }
      } else {
        validated[part] = parsed.data
      }
    }

    if (details.length > 0) {
      return next(
        new AppError(422, 'VALIDATION_ERROR', 'Validation failed', details),
      )
    }

    req.validated = validated
    return next()
  }
}
```

### Pattern 4: Complete 14-Model Prisma Schema (`FOUND-02`, `D-09`)

Exact models required by `FOUND-02` and `ROADMAP.md`:

| Model | Key Fields & Constraints | Soft-Delete / Deletion Policy (`D-09`) |
|-------|--------------------------|----------------------------------------|
| `User` | `id` (cuid), `name`, `email` (`@unique`), `passwordHash`, `role` (`UserRole`: `CUSTOMER`, `ADMIN`), `isActive`, `createdAt`, `updatedAt` | Deactivatable (`isActive`); preserves order ownership |
| `RefreshToken` | `id` (cuid), `userId`, `tokenHash` (`@unique`), `familyId`, `expiresAt`, `revokedAt`, `replacedByTokenId`, `createdAt` | Hard-deletable / revocable (`revokedAt`) |
| `Address` | `id` (cuid), `userId`, `fullName`, `phone`, `line1`, `line2?`, `city`, `state`, `postalCode`, `country` (`"India"`), `isDefault`, `createdAt`, `updatedAt` | Cascade delete with user or user deletion |
| `Category` | `id` (cuid), `slug` (`@unique`), `name`, `tagline`, `featuredLabel?`, `imageUrl?`, `sortOrder`, `isActive`, `archivedAt?`, `createdAt`, `updatedAt` | Soft delete (`isActive`, `archivedAt`) |
| `Product` | `id` (cuid), `categoryId`, `slug` (`@unique`), `name`, `subtitle`, `description?`, `badge?`, `badgeVariant?`, `isFeatured`, `isActive`, `archivedAt?`, `createdAt`, `updatedAt` | Soft delete (`isActive`, `archivedAt`) |
| `ProductVariant` | `id` (cuid), `productId`, `sku` (`@unique`), `title`, `size?`, `color?`, `finish?`, `pricePaise` (`Int`), `compareAtPaise` (`Int?`), `stock` (`Int`), `isDefault`, `isActive`, `archivedAt?`, `createdAt`, `updatedAt` | Soft delete (`isActive`, `archivedAt`); atomic stock updates in Phase 6 |
| `ProductImage` | `id` (cuid), `productId`, `url`, `altText?`, `sortOrder`, `isPrimary`, `createdAt` | Ordered gallery (`@@index([productId, sortOrder])`) |
| `Cart` | `id` (cuid), `userId` (`@unique`), `createdAt`, `updatedAt` | One persistent cart per authenticated user |
| `CartItem` | `id` (cuid), `cartId`, `variantId`, `quantity` (`Int`), `createdAt`, `updatedAt`, `@@unique([cartId, variantId])` | Hard delete on remove/checkout |
| `WishlistItem` | `id` (cuid), `userId`, `productId`, `createdAt`, `@@unique([userId, productId])` | Hard delete on toggle off |
| `PromoCode` | `id` (cuid), `code` (`@unique`), `description?`, `discountType` (`PERCENTAGE` \| `FIXED_PAISE`), `discountValue` (`Int`), `minOrderPaise` (`Int`), `maxDiscountPaise` (`Int?`), `maxUses` (`Int?`), `usedCount` (`Int`), `startsAt?`, `expiresAt?`, `isActive`, `archivedAt?`, `createdAt`, `updatedAt` | Soft delete (`isActive`, `archivedAt`) |
| `Order` | `id` (cuid), `orderNumber` (`@unique`), `userId`, `promoCodeId?`, `status` (`OrderStatus`: `PENDING`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`), `subtotalPaise` (`Int`), `discountPaise` (`Int`), `shippingPaise` (`Int`), `totalPaise` (`Int`), `currency` (`"INR"`), `shippingAddressSnapshot` (`Json`), `promoCodeSnapshot?`, `razorpayOrderId?` (`@unique`), `razorpayPaymentId?` (`@unique`), `paidAt?`, `createdAt`, `updatedAt` | Never hard-deleted; status transitions only |
| `OrderItem` | `id` (cuid), `orderId`, `productId?` (`onDelete: SetNull`), `variantId?` (`onDelete: SetNull`), `productName`, `productSlug`, `variantTitle`, `sku`, `imageUrl?`, `unitPricePaise` (`Int`), `quantity` (`Int`), `lineTotalPaise` (`Int`) | Immutable purchase-time snapshot (`D-09`) |
| `PaymentEvent` | `id` (cuid), `orderId?`, `provider` (`"RAZORPAY"`), `eventType`, `externalEventId` (`@unique`), `razorpayOrderId?`, `razorpayPaymentId?`, `payload` (`Json`), `status`, `processedAt?`, `createdAt` | Append-only audit + webhook idempotency via unique `externalEventId` |

**Enums:**
- `UserRole`: `CUSTOMER`, `ADMIN`
- `DiscountType`: `PERCENTAGE`, `FIXED_PAISE`
- `OrderStatus`: `PENDING`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`

### Pattern 5: Catalog Seed Alignment (`D-04`, `D-05`, `D-06`)

Exact 4 categories and 8 products from `frontend/src/data/catalog.js` to upsert idempotently in `backend/prisma/seed.js`:

**Categories (by `slug`):**
1. `electronics` — `"Electronics & Sound"`, tagline `"Acoustic instruments & sculpted personal tech"`, featuredLabel `"Atelier Audio"`, imageUrl `"/editorial/electronics-headphones.svg"`, sortOrder `1`
2. `fashion` — `"Fashion & Apparel"`, tagline `"Double-faced cashmere, merino & tailored silhouettes"`, featuredLabel `"Autumn Tailoring"`, imageUrl `"/editorial/fashion-overcoat.svg"`, sortOrder `2`
3. `accessories` — `"Leather & Horology"`, tagline `"Minimalist timepieces & full-grain travel essentials"`, featuredLabel `"Signature Carry"`, imageUrl `"/editorial/accessories-chrono.svg"`, sortOrder `3`
4. `home-living` — `"Home & Living"`, tagline `"Stoneware vessels, travertine lamps & tactile objects"`, featuredLabel `"Quiet Living"`, imageUrl `"/editorial/home-carafe.svg"`, sortOrder `4`

**Products (by `slug`) + Default Variant Matching `frontend/src/data/catalog.js` + 1–2 Additional Variants:**
1. `aurum-anc-studio-headphones` (`electronics`) — Default SKU `TC-AUD-904`, `2499000` paise (`compareAtPaise: 2899000`), badge `"Signature Edition"`, `badgeVariant: "brand"`, images: `electronics-headphones.svg` (primary), `electronics-speaker.svg`. Extra variants e.g. `TC-AUD-904-OBS` (Obsidian Matte), `TC-AUD-904-SLV` (Brushed Titanium).
2. `montclair-camel-cashmere-overcoat` (`fashion`) — Default SKU `TC-APP-218`, `3250000` paise (`null`), badge `"Atelier Drop"`, `badgeVariant: "accent"`, images: `fashion-overcoat.svg`, `fashion-knit.svg`. Extra size variants (`S`, `M`, `L` — default `M` keeps SKU `TC-APP-218`).
3. `solstice-champagne-dress-chronometer` (`accessories`) — Default SKU `TC-ACC-412`, `1849000` paise (`2100000`), badge `"Limited Run"`, `badgeVariant: "highlight"`, images: `accessories-chrono.svg`, `accessories-folio.svg`. Extra strap/dial finish variants.
4. `kyoto-stoneware-pour-over-set` (`home-living`) — Default SKU `TC-HOM-107`, `649000` paise (`null`), badge `"In Stock"`, `badgeVariant: "success"`, images: `home-carafe.svg`, `home-lamp.svg`. Extra glaze finish variants.
5. `monolith-reference-wireless-speaker` (`electronics`) — Default SKU `TC-AUD-512`, `4299000` paise (`null`), badge `"New Arrival"`, `badgeVariant: "brand"`, images: `electronics-speaker.svg`, `electronics-headphones.svg`.
6. `fine-merino-crewneck-trio` (`fashion`) — Default SKU `TC-APP-330`, `899000` paise (`1050000`), badge `"Essential"`, `badgeVariant: "default"`, images: `fashion-knit.svg`, `fashion-overcoat.svg`.
7. `atelier-vegetable-tanned-folio` (`accessories`) — Default SKU `TC-ACC-609`, `1149000` paise (`null`), badge `"Crafted"`, `badgeVariant: "brand"`, images: `accessories-folio.svg`, `accessories-chrono.svg`.
8. `lumina-travertine-opal-lamp` (`home-living`) — Default SKU `TC-HOM-240`, `1499000` paise (`1750000`), badge `"Low Stock"`, `badgeVariant: "warning"`, images: `home-lamp.svg`, `home-carafe.svg` (keep default variant stock low, e.g., `3`, matching the `"Low Stock"` badge so Phase 7 admin low-stock alerts work immediately!).

**Idempotency strategy:**
- `category.upsert({ where: { slug }, update: {...}, create: {...} })`
- `product.upsert({ where: { slug }, update: {...}, create: {...} })`
- `productVariant.upsert({ where: { sku }, update: {...}, create: {...} })`
- For `ProductImage`: replace/sync deterministically inside seed (e.g., `deleteMany({ where: { productId } })` followed by `createMany`, or `upsert` by `(productId, sortOrder)` unique key) so re-running `npm run db:seed` never duplicates gallery images!
- `promoCode.upsert({ where: { code }, ... })` for 2 sample codes (e.g., `ATELIER10` 10% off min ₹5,000 capped at ₹2,500, and `WELCOME1000` ₹1,000 flat off min ₹10,000).
- `user.upsert({ where: { email: adminEmail }, ... })` per **D-05** (only create/update if `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD` are set, or dev-only fallback when `NODE_ENV === 'development'`; never seed a hardcoded admin password in production or test unless configured).

### Anti-Patterns to Avoid
- **Putting `url = env("DATABASE_URL")` in `schema.prisma`:** Breaks Prisma 7 CLI (`prisma.config.js` owns it) [CITED: prisma.io].
- **Using `app.all('*', ...)` or `app.use('*', ...)` in Express 5:** Throws `PathError: Missing parameter name` in `path-to-regexp` v8; use pathless `app.use(notFoundHandler)` [CITED: expressjs.com].
- **Mutating `req.query = parsed.data` in validation middleware:** Throws `TypeError: Cannot set property query of #<IncomingMessage> which has only a getter` in Express 5; attach to `req.validated` instead.
- **Using `error.flatten()` or `error.format()` in Zod 4:** Deprecated in Zod 4; use `error.issues` or `z.flattenError(error)` [CITED: zod.dev].
- **Using relative imports without `.js` extension:** Node 24 ESM throws `ERR_MODULE_NOT_FOUND`; every local ESM import must end in `.js`.
- **Committing `.env` or modifying root `package-lock.json`:** Keep `.env` gitignored and run all `npm install` commands inside `backend/` (`D-10`).

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| HTTP security headers | Custom `res.setHeader` chains | `helmet` | Handles CSP, HSTS, X-Frame-Options, referrer policy, and header edge cases |
| CORS preflight & origin checks | Manual `Access-Control-Allow-*` middleware | `cors` | Properly handles `OPTIONS` preflight, `Vary: Origin`, and `credentials: true` |
| Request/env schema validation | Hand-written `if (!req.body.x)` validators | `zod` | Composable schemas, coercion, nested path errors (`issues`), type-safe defaults |
| Password hashing | `crypto.scrypt` / `sha256` custom salt | `argon2` | Standard PHC format string, tunable memory/time cost, constant-time verify |
| Structured logging & secret masking | `console.log(JSON.stringify(...))` | `pino` + `pino-http` | Fast async logging, automatic `req`/`res` serialization, built-in `redact` paths |
| Rate limiting | In-memory `Map` counters | `express-rate-limit` | Standard `RateLimit-*` headers, window resets, clean store interface for future Redis |
| HTTP integration harness | `http.createServer` + `fetch` on random ports | `supertest` | Binds ephemeral socket directly on `app` instance and tears down automatically |

---

## Common Pitfalls

### Pitfall 1: `backend/.env.example` vs `D-12` Razorpay Validation Mismatch
**What goes wrong:** `backend/.env.example` currently has `PAYMENT_PROVIDER=RAZORPAY` with placeholder `RAZORPAY_KEY_ID=rzp_test_replace_with_key_id`. If Zod validation strictly checks `PAYMENT_PROVIDER.toUpperCase() === 'RAZORPAY'` for non-placeholder Razorpay keys, Phase 1 devs copying `backend/.env.example` without real Razorpay credentials will crash on startup — contradicting **D-12** ("allowing Razorpay secrets to remain optional until `PAYMENT_PROVIDER === 'razorpay'` in Phase 6 or `NODE_ENV === 'production'`").
**How to avoid:** Update `backend/.env.example` in Phase 1 (`D-10`) to default `PAYMENT_PROVIDER=NONE` (or comment out/document `RAZORPAY` for Phase 6) AND make `env.js` validate `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` as required ONLY when `NODE_ENV === 'production'` OR `PAYMENT_PROVIDER === 'RAZORPAY'` (case-insensitive) — and ensure `env.test.js` explicitly tests both modes!

### Pitfall 2: Prisma 7 `prisma.config.js` Not Loading `.env`
**What goes wrong:** Running `npx prisma migrate dev` or `npx prisma db seed` fails with `Environment variable not found: DATABASE_URL` even though `backend/.env` exists.
**Why it happens:** Prisma 7 CLI stopped auto-loading `.env` files when `prisma.config.js` is present [CITED: prisma.io].
**How to avoid:** Put `import 'dotenv/config'` on line 1 of `backend/prisma.config.js` AND `backend/prisma/seed.js` (and `backend/src/server.js`).

### Pitfall 3: Prisma 7 `prisma-client` vs `prisma-client-js` in Plain JavaScript ESM
**What goes wrong:** Using `provider = "prisma-client"` generates `.ts` files under `src/generated/prisma/` which fail when imported by `node src/server.js` or `node prisma/seed.js`.
**How to avoid:** Explicitly set `provider = "prisma-client-js"` and `output = "../src/generated/prisma"` in `backend/prisma/schema.prisma`, verify `npx prisma generate` emits `.js` files, and import from `../generated/prisma/index.js` (verified immediately after generate).

### Pitfall 4: `ProductImage` Paths & Vite Asset Hashing (`D-06`)
**What goes wrong:** `frontend/src/data/catalog.js` currently uses Vite static ES imports (`import electronicsHeadphones from '../assets/editorial/electronics-headphones.svg'`), which Vite fingerprints during `vite build` (e.g., `/assets/electronics-headphones-Ab12Cd.svg`). If PostgreSQL `ProductImage.url` stores `/src/assets/editorial/...`, it breaks in production `dist/` builds!
**How to avoid:** Standardize seeded `ProductImage.url` values in `seed.js` as clean public-relative paths `/editorial/electronics-headphones.svg` (matching the exact filenames in `frontend/src/assets/editorial/`), and document in Phase 2/4 that the 10 SVG files should also be served from `frontend/public/editorial/` (or resolved via a frontend asset map) so `/editorial/*.svg` resolves cleanly in both dev and production builds.

### Pitfall 5: `Express 5` `pino-http` + `X-Request-Id` on Error & 404 Paths
**What goes wrong:** Setting `X-Request-Id` inside a route handler misses 404s, rate-limit 429s, or malformed JSON `SyntaxError`s thrown by `express.json()`.
**How to avoid:** Generate/propagate `X-Request-Id` in `pino-http` `genReqId(req, res)` (or a tiny pre-middleware mounted right after `helmet`/`cors` and before `express.json()` and `rateLimiter`) so `res.setHeader('X-Request-Id', req.id)` runs unconditionally for every single request.

### Pitfall 6: Database Integration Tests Mutating Dev Data or Crashing When DB Is Down (`D-07`, `D-08`)
**What goes wrong:** Integration tests point at `DATABASE_URL` (wiping seeded dev records) or fail the entire `npm test` run with `ECONNREFUSED` when PostgreSQL isn't started.
**How to avoid:** Configure `DATABASE_URL_TEST` pointing to a dedicated `thrive_cart_test` database, add a `isTestDbAvailable()` preflight check (`SELECT 1` with short timeout) in integration test setup that calls Vitest's `describe.skipIf(!dbAvailable)` with a clear console notice, and truncate all tables (`TRUNCATE TABLE ... RESTART IDENTITY CASCADE`) between integration suites.

---

## Code Examples

### 1. Zod v4 Startup Environment Validation (`backend/src/config/env.js`)
```javascript
// Source: zod.dev (Zod v4 API) + D-12 requirements
import { z } from 'zod'

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    CLIENT_URL: z.string().url(),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    DATABASE_URL_TEST: z.string().optional(),
    JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 chars'),
    JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 chars'),
    JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
    PAYMENT_PROVIDER: z
      .enum(['NONE', 'RAZORPAY', 'none', 'razorpay'])
      .transform((v) => v.toUpperCase())
      .default('NONE'),
    RAZORPAY_KEY_ID: z.string().optional(),
    RAZORPAY_KEY_SECRET: z.string().optional(),
    RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
    SEED_ADMIN_EMAIL: z.string().email().optional(),
    SEED_ADMIN_PASSWORD: z.string().min(8).optional(),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).optional(),
  })
  .superRefine((data, ctx) => {
    const needsRazorpay =
      data.NODE_ENV === 'production' || data.PAYMENT_PROVIDER === 'RAZORPAY'
    if (needsRazorpay) {
      for (const key of ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET']) {
        if (!data[key]) {
          ctx.addIssue({
            code: 'custom',
            path: [key],
            message: `${key} is required when PAYMENT_PROVIDER=RAZORPAY or NODE_ENV=production`,
          })
        }
      }
    }
  })

export function parseEnv(rawEnv = process.env) {
  const result = envSchema.safeParse(rawEnv)
  if (!result.success) {
    const formatted = result.error.issues
      .map((i) => `${i.path.join('.') || 'env'}: ${i.message}`)
      .join('; ')
    throw new Error(`Invalid environment configuration: ${formatted}`)
  }
  return result.data
}
```

### 2. Pino Logger + `X-Request-Id` Correlation (`backend/src/config/logger.js`)
```javascript
// Source: github.com/pinojs/pino-http
import { randomUUID } from 'node:crypto'
import pino from 'pino'
import pinoHttp from 'pino-http'

export function createLogger(env) {
  return pino({
    level: env.LOG_LEVEL || (env.NODE_ENV === 'test' ? 'silent' : 'info'),
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'res.headers["set-cookie"]',
        '*.password',
        '*.passwordHash',
        '*.refreshToken',
      ],
      censor: '[REDACTED]',
    },
  })
}

export function createHttpLogger(logger) {
  return pinoHttp({
    logger,
    genReqId(req, res) {
      const incoming = req.headers['x-request-id']
      const id =
        typeof incoming === 'string' && incoming.trim().length > 0 && incoming.length <= 128
          ? incoming.trim()
          : randomUUID()
      res.setHeader('X-Request-Id', id)
      return id
    },
  })
}
```

### 3. Health Probe Endpoint (`backend/src/routes/health.routes.js`)
```javascript
// Per D-11: { status: 'ok' | 'degraded', db: 'up' | 'down', uptimeSeconds, timestamp }
import { Router } from 'express'
import { sendSuccess } from '../utils/apiResponse.js'

export function createHealthRouter({ prisma }) {
  const router = Router()

  router.get('/', async (_req, res) => {
    let dbUp = false
    try {
      await prisma.$queryRaw`SELECT 1`
      dbUp = true
    } catch {
      dbUp = false
    }

    const payload = {
      status: dbUp ? 'ok' : 'degraded',
      db: dbUp ? 'up' : 'down',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    }

    return res.status(dbUp ? 200 : 503).json({
      success: dbUp,
      ...(dbUp
        ? { data: payload }
        : {
            data: payload,
            error: {
              code: 'SERVICE_UNAVAILABLE',
              message: 'Database connectivity check failed',
            },
          }),
    })
  })

  return router
}
```
*(Planner note: confirm exact envelope on `503` — either `{ success: true, data: payload }` for `200` and `{ success: false, data: payload, error: { code: 'SERVICE_UNAVAILABLE', message: ... } }` or matching D-01 + D-11 cleanly without breaking `D-11`'s top-level/data fields. Keeping `status`, `db`, `uptimeSeconds`, `timestamp` inside `data` (or top-level + `data`) should be explicitly aligned with `D-01` and `D-11` in the plan!)*

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `url = env("DATABASE_URL")` inside `schema.prisma` | `prisma.config.js` with `defineConfig({ datasource: { url: env("DATABASE_URL") } })` | Prisma 7 (2025) | `schema.prisma` fails validation if `url` is inside `datasource db` |
| `package.json` `"prisma": { "seed": "..." }` | `migrations: { seed: "node prisma/seed.js" }` in `prisma.config.js` | Prisma 7 (2025) | `prisma migrate dev` no longer auto-seeds; invoke `npx prisma db seed` explicitly |
| `new PrismaClient()` without options | `new PrismaClient({ adapter: new PrismaPg(pool) })` | Prisma 7 (2025) | Direct PostgreSQL connection requires `@prisma/adapter-pg` + `pg` |
| `express-async-handler` + `app.all('*', ...)` | Express 5 native async forwarding + pathless `app.use(notFound)` / named `/*splat` | Express 5 (2024–2025) | Simplifies routes; unnamed `*` throws `PathError` at boot |
| `zodError.flatten()` / `zodError.format()` | `z.flattenError(err)` / `z.treeifyError(err)` / `err.issues` | Zod 4 (2025) | Legacy methods deprecated in Zod 4 |

---

## Environment Availability

Probed via `run_command` in workspace (`c:\Users\Shweta\Desktop\E-commerce-`):

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | `backend/` ESM runtime & tests | ✓ | `v24.18.0` | — |
| npm | Package installation in `backend/` | ✓ | `11.16.0` | — |
| Docker CLI / `docker-compose.exe` | Local PostgreSQL 16 container (`docker-compose.yml`) | ✓ (installed) / ✗ (access denied in sandbox) | Docker `29.9.3` | Host shell outside sandbox starts `docker compose up -d` |
| PostgreSQL 16 on `localhost:5432` | Migrations, seeding, DB integration tests | ✗ (`PG_PORT_5432=CLOSED`) | — | Unit tests + mocked `/api/health` run offline; integration tests auto-skip cleanly when unreachable (`D-07`) |
| Python / pip | `slopcheck` check | ✓ (`Python313`, `pip.exe`) | `3.13` | Offline sandbox blocks `pip install slopcheck` |

**Blocking environment notes for Execution:**
- Inside this sandbox, `C:\Users\Shweta\.docker\config.json` returned `Access is denied`, port `5432` is closed, and outbound DNS to `registry.npmjs.org` is blocked. Execution of `npm install`, `docker compose up -d`, `npx prisma migrate dev`, `npx prisma db seed`, and live DB integration tests must run in a host/unrestricted terminal where Docker Desktop & npm registry access are available (or behind a `checkpoint:human-action` / host verification step).

---

## Validation Architecture

`workflow.nyquist_validation` is absent in `.planning/config.json` → **enabled**.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `vitest` (`^5.1.2`) + `supertest` (`^7.3.2`) |
| Config file | `backend/vitest.config.js` (to be created in Wave 0) |
| Environment | `node` (`environment: 'node'`, `fileParallelism: false` for DB integration safety, or separate unit vs integration scripts) |
| Quick run command | `npm --prefix backend run test:unit` (runs mocked unit + Supertest HTTP tests in `< 3s` without PostgreSQL) |
| Full suite command | `npm --prefix backend test` (runs unit + Supertest + PostgreSQL integration tests against `DATABASE_URL_TEST`, auto-skipping DB integration suites with notice if `DATABASE_URL_TEST` is unreachable) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| `FOUND-01` | Env Zod validation (core required, Razorpay conditional), `helmet`, strict CORS, `X-Request-Id`, `404` & `422` `VALIDATION_ERROR` field details, prod stack-trace stripping | unit + Supertest | `npx --prefix backend vitest run tests/unit/env.test.js tests/unit/validate.test.js tests/unit/errorHandler.test.js` | ❌ Wave 0 |
| `FOUND-02` | All 14 Prisma models, enums, unique constraints (`slug`, `sku`, `email`, `code`, `externalEventId`), soft-delete fields, and `OrderItem` snapshot fields migrate & query cleanly on `thrive_cart_test` | integration (`DATABASE_URL_TEST`) | `npx --prefix backend vitest run tests/integration/schema.seed.test.js` | ❌ Wave 0 |
| `FOUND-03` | `seed.js` idempotently populates 4 categories, 8 products (2–3 variants each, integer paise), promo codes, and admin user without duplicating on re-run | integration (`DATABASE_URL_TEST`) | `npx --prefix backend vitest run tests/integration/schema.seed.test.js` | ❌ Wave 0 |
| `FOUND-04` | `GET /api/health` returns `200` `{ status: 'ok', db: 'up', ... }` when DB responds and `503` `{ status: 'degraded', db: 'down', ... }` when DB query rejects, with no leaked env/stack | unit/integration (Supertest) | `npx --prefix backend vitest run tests/integration/health.test.js` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `npm --prefix backend run test:unit`
- **Per wave merge:** `npm --prefix backend test`
- **Phase gate:** Full suite (`npm --prefix backend test`), `npx --prefix backend prisma validate`, and live `GET /api/health` check green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `backend/vitest.config.js` — Node environment config, `setupFiles: ['./tests/setup.js']`, `fileParallelism: false`
- [ ] `backend/tests/setup.js` — Sets safe `NODE_ENV=test` defaults (`JWT_*`, `CLIENT_URL`, `DATABASE_URL`) before module imports
- [ ] `backend/tests/helpers/testDb.js` — `canConnectTestDb()` probe + `resetTestDb(prisma)` table truncation helper (`D-07`, `D-08`)
- [ ] `backend/tests/unit/env.test.js` — Covers `FOUND-01` (`D-12`)
- [ ] `backend/tests/unit/validate.test.js` — Covers `FOUND-01` (`D-02`)
- [ ] `backend/tests/unit/errorHandler.test.js` — Covers `FOUND-01` (`D-01`, `D-03`)
- [ ] `backend/tests/integration/health.test.js` — Covers `FOUND-04` (`D-11`) & `FOUND-01` headers
- [ ] `backend/tests/integration/schema.seed.test.js` — Covers `FOUND-02` & `FOUND-03` (`D-04`, `D-05`, `D-07`, `D-08`, `D-09`)

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | Partial (`seed.js` admin hashing) | `argon2` password hashing (`utils/password.js`); never store plaintext or weak SHA passwords |
| V3 Session Management | Schema only (`RefreshToken`) | `RefreshToken.tokenHash` + `familyId` + `revokedAt` modeled in Prisma for Phase 3 |
| V4 Access Control | Schema only (`UserRole`) | `UserRole` enum (`CUSTOMER`, `ADMIN`) in Prisma; admin seed gated by env (`D-05`) |
| V5 Input Validation | **Yes** | `zod` v4 env validation at boot + `validate()` middleware for `body`/`params`/`query` |
| V6 Cryptography | Yes (`argon2`, `crypto.randomUUID`) | `argon2` for password hashing, `node:crypto.randomUUID()` for `X-Request-Id` |
| V7 Error Handling & Logging | **Yes** | Pino `redact` for auth/cookies/passwords; production stack traces stripped (`D-03`) |
| V14 Configuration & HTTP Headers | **Yes** | `helmet`, strict `cors` (`CLIENT_URL`), `express-rate-limit`, `express.json({ limit: '100kb' })`, `/api/health` leaks no env/versions (`D-11`) |

### Known Threat Patterns for Express 5 + Prisma 7 + PostgreSQL

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| SQL Injection | Tampering | Prisma parameterized ORM & tagged template `$queryRaw\`SELECT 1\`` (never `$queryRawUnsafe`) |
| Sensitive Log Leakage | Information Disclosure | Pino `redact` paths on `authorization`, `cookie`, `set-cookie`, `password*`, `refreshToken` |
| Stack Trace / Env Exposure | Information Disclosure | `errorHandler.js` omits `stack` when `NODE_ENV === 'production'`; `/api/health` returns only `{ status, db, uptimeSeconds, timestamp }` |
| Unrestricted CORS / CSRF Surface | Elevation / Spoofing | Strict single-origin `cors({ origin: env.CLIENT_URL, credentials: true })` |
| Oversized JSON DoS | Denial of Service | `express.json({ limit: '100kb' })` + `express-rate-limit` |
| Default Admin Credentials in Production | Elevation of Privilege | `D-05`: skip admin seed in production if `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` unset; dev fallback allowed only when `NODE_ENV === 'development'` |

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | All 16 npm packages (`express@^5.3.0`, `prisma@^7.10.0`, `@prisma/client@^7.10.0`, `@prisma/adapter-pg@^7.10.0`, `pg@^8.23.1`, `zod@^4.6.7`, `helmet@^8.3.0`, `cors@^2.8.6`, `express-rate-limit@^8.7.5`, `pino@^10.4.0`, `pino-http@^11.0.0`, `argon2@^0.45.2`, `cookie-parser@^1.4.7`, `dotenv@^18.0.10`, `vitest@^5.1.2`, `supertest@^7.3.2`) pass `npm view` / `slopcheck` cleanly and `argon2` prebuilds install on Windows Node 24.18.0 | Standard Stack & Package Legitimacy Audit | Low-Medium: If `argon2` lacks a Node 24 Windows prebuild and lacks VC++ build tools, swap to `@node-rs/argon2` or `bcryptjs`; planner should include a verification step before/during install |
| A2 | `provider = "prisma-client-js"` in Prisma 7.10.x emits `src/generated/prisma/index.js` loadable directly in plain Node 24 ESM (`"type": "module"`) with `PrismaPg` | Standard Stack & Pattern 1 | Medium: Verify exact generated entry filename (`index.js` vs `client.js`) immediately after `npx prisma generate` |
| A3 | `docker-compose.yml` PostgreSQL 16 container starts cleanly on host outside sandbox on `localhost:5432` and allows creating `thrive_cart_test` database | Environment Availability & Validation Architecture | Low: If host uses a different port, update `DATABASE_URL` / `DATABASE_URL_TEST` in `backend/.env` |

---

## Open Questions

1. **Exact `/api/health` 503 JSON Envelope (`D-01` vs `D-11`)**
   - What we know: `D-01` says `{ success: true, data, meta? }` and `{ success: false, error: { code, message, details? } }`. `D-11` says `GET /api/health` returns `{ status: 'ok' | 'degraded', db: 'up' | 'down', uptimeSeconds, timestamp }` (`200` vs `503`).
   - What's unclear: Whether `status`, `db`, `uptimeSeconds`, `timestamp` live inside `data` (`{ success: true, data: { status: 'ok', ... } }`) and whether `503` includes `data` alongside `error` (`{ success: false, data: { status: 'degraded', db: 'down', ... }, error: { code: 'SERVICE_UNAVAILABLE', message: '...' } }`).
   - Recommendation: Return `{ success: true, data: { status: 'ok', db: 'up', uptimeSeconds, timestamp } }` on `200`, and `{ success: false, data: { status: 'degraded', db: 'down', uptimeSeconds, timestamp }, error: { code: 'SERVICE_UNAVAILABLE', message: 'Database unavailable' } }` on `503` — satisfies both `D-01` and `D-11` cleanly.

2. **`WishlistItem` Granularity (`Product` vs `ProductVariant`)**
   - What we know: Current `ProductCard.jsx` and `StorefrontContext.jsx` toggle wishlist by `product.id`, while Phase 4 introduces `/products/:slug` with variants.
   - Recommendation: Key `WishlistItem` on `@@unique([userId, productId])` (with optional `variantId` nullable column) so Phase 4/5 can support both card-level product hearting and optional variant preference without a breaking migration.

3. **Serving Seeded `/editorial/*.svg` Paths in Phase 4 (`D-06`)**
   - What we know: Editorial SVGs currently live in `frontend/src/assets/editorial/*.svg` (bundled by Vite JS imports, not under `frontend/public/`).
   - Recommendation: Seed `ProductImage.url` as `/editorial/<filename>.svg` (matching exact filenames in `frontend/src/assets/editorial/`) and note for Phase 2/4 to copy/expose them in `frontend/public/editorial/` (or map them in a small frontend resolver) so URLs render identically in dev & prod.

---

## Sources

### Primary (HIGH confidence)
- Workspace files: `.planning/phases/01-backend-postgresql-foundation/01-CONTEXT.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/PROJECT.md`, `docker-compose.yml`, `backend/.env.example`, `frontend/src/data/catalog.js`, `frontend/vite.config.js`, `GEMINI.md`
- Prisma 7 official docs (`prisma.io`): `prisma.config.js` `defineConfig`, `migrations.seed`, removal of `url` from `schema.prisma`, mandatory `@prisma/adapter-pg` driver adapter, and `prisma-client` (`.ts`) vs `prisma-client-js` generator behavior
- Express 5 official migration guide (`expressjs.com`): native async promise rejection forwarding, `path-to-regexp` v8 wildcard changes, read-only `req.query` getter
- Zod v4 official docs (`zod.dev`): `z.flattenError()`, `z.treeifyError()`, `safeParse()` & `error.issues`
- Vitest official docs (`vitest.dev`): `environment: 'node'`, `setupFiles`, `fileParallelism`

### Secondary (MEDIUM confidence)
- `pino-http` GitHub documentation: `genReqId` `X-Request-Id` propagation and Pino `redact` paths
- `npmjs.com` / `snyk.io` web search results for current 2026 major/minor package versions (`express@5.3.0`, `prisma@7.10.0`, `@prisma/adapter-pg@7.10.0`, `pg@8.23.1`, `zod@4.6.7`, `helmet@8.3.0`, `cors@2.8.6`, `express-rate-limit@8.7.5`, `pino@10.4.0`, `pino-http@11.0.0`, `argon2@0.45.2`, `cookie-parser@1.4.7`, `dotenv@18.0.10`, `vitest@5.1.2`, `supertest@7.3.2`)

---

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM-HIGH (APIs and versions confirmed via official docs & npmjs search; offline sandbox blocked `npm view`/`slopcheck`, so packages are marked `[ASSUMED]` for pre-install verification)
- Architecture & schema: HIGH (14 models, D-01..D-12, Express 5 app/server split, and Prisma 7 adapter pattern completely mapped to `REQUIREMENTS.md` & `catalog.js`)
- Pitfalls: HIGH (Prisma 7 pure-JS generator trap, `prisma.config.js` `dotenv` trap, Express 5 `req.query` getter + wildcard trap, `backend/.env.example` `PAYMENT_PROVIDER` mismatch, and asset path continuity all caught)

**Research date:** 2026-12-06
**Valid until:** 2027-01-05 (30 days; pin `prisma@^7.10.0` `<8.0.0`)
