# Stack Research

**Domain:** Full-Stack Luxury E-Commerce Platform (Node.js + Express + Prisma + PostgreSQL + React/Vite)
**Researched:** 2026-12-06
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Node.js | `24.18.0` (observed runtime) | Backend JavaScript runtime | Matches existing workspace runtime (`STACK.md`); native ESM support without transpilation |
| Express | `^5.3.0` | HTTP API framework | Active default major release; natively catches rejected promises in async route handlers without wrapper boilerplate |
| Prisma + `@prisma/client` | `^7.10.1` | PostgreSQL ORM & migrations | Current production Prisma line; TypeScript/WASM runtime (`prisma-client` generator) with declarative schema & migrations |
| `@prisma/adapter-pg` + `pg` | `latest` (Prisma 7 line) + `^8.x` | PostgreSQL driver adapter & pool | Mandatory driver adapter for PostgreSQL in Prisma 7; explicit `pg.Pool` connection management |
| PostgreSQL | `16-alpine` (existing `docker-compose.yml`) | Primary relational database | Already provisioned in `docker-compose.yml` (`thrive_cart_postgres`); ACID transactions for inventory/orders |
| React + Vite + Tailwind CSS | `^19.3.1` / `^8.4.0` / `^4.3.5` | Existing storefront SPA | Already built in `frontend/` and preserved per project constraints |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `razorpay` | `^2.9.8` | Official Razorpay Node SDK | Order creation (`orders.create`) and payment/refund verification (`backend/`) |
| `zod` | `^4.6.7` | Request/env schema validation | Validate env vars at boot and all `req.body` / `req.params` / `req.query` inputs |
| `helmet` | `^8.x` | HTTP security headers | Default middleware on Express app (CSP, HSTS, X-Frame-Options, etc.) |
| `cors` | `^2.8.x` | Strict CORS policy | Restrict origins to `CLIENT_URL` with `credentials: true` for HttpOnly cookies |
| `express-rate-limit` | `^7.x` / `^8.x` | API abuse & brute-force protection | Strict limits on `/api/auth/*`, `/api/checkout/*`, and `/api/webhooks/*` |
| `jsonwebtoken` | `^9.x` | Access & refresh JWT signing/verification | Short-lived access tokens + rotated refresh tokens (`backend/.env.example`) |
| `argon2` (or `bcryptjs`) | `^0.41.x` / `^3.x` | Password & refresh-token hashing | Secure password hashing and hashed refresh token storage in PostgreSQL |
| `cookie-parser` | `^1.4.x` | Cookie parsing | Read/clear HttpOnly `refreshToken` cookies cleanly |
| `pino` + `pino-http` | `^9.x` / `^10.x` | Structured JSON logging | Production-grade request logging with redaction for `Authorization`/`Cookie` headers |
| `dotenv` | `^16.x` | Env loading | Load `.env` in `backend/` and `prisma.config.js` |

### Development & Testing Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| `vitest` | Unit & integration test runner | Works natively with Vite 8 (Rolldown) in `frontend/` and pure Node ESM in `backend/` |
| `supertest` | HTTP API integration testing | Exercises Express routes directly against test DB/mocks without binding fixed ports |
| `@testing-library/react` + `@testing-library/dom` + `@testing-library/user-event` + `@testing-library/jest-dom` + `jsdom` | React 19 UI testing | Verified compatible with React 19 + Vite 8; register `cleanup()` in `afterEach` |
| `nodemon` (or `node --watch`) | Backend dev reload | Node 24 supports native `node --watch` with zero extra dependency |

## Installation

```bash
# Backend (inside backend/ with "type": "module")
npm install express @prisma/client @prisma/adapter-pg pg razorpay zod helmet cors express-rate-limit jsonwebtoken argon2 cookie-parser pino pino-http dotenv
npm install -D prisma vitest supertest

# Frontend testing & cleanup (inside frontend/)
npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Express 5 (ESM JS) | Fastify + Drizzle | High-throughput raw JSON APIs where schema-as-SQL is preferred over Prisma migrations |
| Prisma 7 (JavaScript ESM) | Prisma 7 (TypeScript) | Teams wanting compile-time `tsc` checks across backend services; avoided here per user stack alignment |
| `vitest` + `supertest` | Jest | Legacy CommonJS codebases; Jest requires experimental flags for native ESM in Node 24 |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Client-submitted `price` / `total` in checkout | Allows trivial price tampering via browser DevTools | Authoritative server-side lookup of `pricePaise` in PostgreSQL |
| Floating-point `Number` / `DECIMAL` rupees in JS | Introduces binary rounding drift (`19.99 * 100`) | Integer `pricePaise` (`Int` in Prisma/PostgreSQL) everywhere |
| Storing JWT refresh tokens in `localStorage` | Vulnerable to XSS token exfiltration | `HttpOnly`, `SameSite=Lax`/`Strict`, `Secure` (in prod) cookies |
| `express-async-handler` with Express 5 | Redundant wrapper; Express 5 forwards rejected promises natively | Native `async` route handlers + centralized error middleware |
| `gsap` (currently unused in `frontend/package.json`) | Dead dependency inflating bundle size (`CONCERNS.md`) | Remove `gsap` unless actively wired, rely on `motion/react` |

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `prisma@7.x` + `@prisma/client@7.x` | `@prisma/adapter-pg` + `pg` + `prisma.config.js` | Prisma 7 requires `prisma.config.js` for `DATABASE_URL`, explicit `output` in `schema.prisma`, and driver adapter instantiation |
| `vitest` | `vite@^8.4.0` + `react@^19.3.1` | Use `mergeConfig` with `vite.config.js` and `cleanup()` in `vitest.setup.js` for React 19 |
| `razorpay@^2.9.8` | Node.js `>=22.2` (`24.18.0` present) | Compatible with workspace Node 24 runtime |

## Sources

- Existing workspace analysis: `.planning/codebase/STACK.md`, `.planning/codebase/INTEGRATIONS.md`, `.planning/codebase/CONCERNS.md`
- Verified package & compatibility checks (2026-12-06): npm/official docs for Express 5 (`5.3.0`), Prisma 7 (`7.10.1`), Razorpay Node SDK (`2.9.8`), Zod 4 (`4.6.7`), Vitest + Vite 8 + React 19.

---
*Stack research for: Luxury E-Commerce Platform*
*Researched: 2026-12-06*
