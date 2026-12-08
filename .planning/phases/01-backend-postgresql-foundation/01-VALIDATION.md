---
phase: 01
slug: backend-postgresql-foundation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-12-06
---

# Phase 01 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (`^5.1.2`) + Supertest (`^7.3.2`) |
| **Config file** | `backend/vitest.config.js` — Wave 0 installs & configures |
| **Quick run command** | `npm --prefix backend run test:unit` |
| **Full suite command** | `npm --prefix backend test` |
| **Estimated runtime** | ~5 seconds (unit + Supertest), ~10 seconds with live PostgreSQL integration |

---

## Sampling Rate

- **After every task commit:** Run `npm --prefix backend run test:unit`
- **After every plan wave:** Run `npm --prefix backend test`
- **Before `/gsd-verify-work`:** Full suite (`npm --prefix backend test`) + `npx --prefix backend prisma validate` + live `GET /api/health` must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 1 | FOUND-01 | T-01-01 | Package manifest ESM & dependency audit before install | smoke | `node -e "import('./backend/package.json', { with: { type: 'json' } })"` | ❌ W0 | ⬜ pending |
| 01-01-02 | 01 | 1 | FOUND-01 | T-01-02 | Zod env fails fast on missing core secrets, allows optional Razorpay in dev (`D-12`) | unit | `npx --prefix backend vitest run tests/unit/env.test.js` | ❌ W0 | ⬜ pending |
| 01-01-03 | 01 | 1 | FOUND-01, FOUND-04 | T-01-03 | `helmet`, strict CORS, Pino redact, `X-Request-Id`, `422` field errors, `/api/health` 200/503 | unit + Supertest | `npx --prefix backend vitest run tests/unit/validate.test.js tests/unit/errorHandler.test.js tests/integration/health.test.js` | ❌ W0 | ⬜ pending |
| 01-02-01 | 02 | 1 | FOUND-02 | T-01-04 | 14 Prisma models, soft-delete flags, immutable `OrderItem` snapshots, `npx prisma validate` | schema + unit | `npx --prefix backend prisma validate` | ❌ W0 | ⬜ pending |
| 01-02-02 | 02 | 2 | FOUND-02, FOUND-03 | T-01-05 | Idempotent seed (`4` categories, `8` products, `2-3` variants, promos, env-gated admin) & live DB migration | integration (`DATABASE_URL_TEST`) | `npx --prefix backend vitest run tests/integration/schema.seed.test.js` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `backend/vitest.config.js` — Node environment, `setupFiles: ['./tests/setup.js']`, `fileParallelism: false`
- [ ] `backend/tests/setup.js` — Safe `NODE_ENV=test` env defaults before imports
- [ ] `backend/tests/helpers/testDb.js` — `canConnectTestDb()` probe + `resetTestDb()` truncation (`D-07`, `D-08`)
- [ ] `backend/tests/unit/env.test.js` — Covers `FOUND-01` (`D-12`)
- [ ] `backend/tests/unit/validate.test.js` — Covers `FOUND-01` (`D-02`)
- [ ] `backend/tests/unit/errorHandler.test.js` — Covers `FOUND-01` (`D-01`, `D-03`)
- [ ] `backend/tests/integration/health.test.js` — Covers `FOUND-04` (`D-11`) & `FOUND-01` security headers
- [ ] `backend/tests/integration/schema.seed.test.js` — Covers `FOUND-02` & `FOUND-03` (`D-04`, `D-05`, `D-07`, `D-08`, `D-09`)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Live PostgreSQL 16 container startup & initial migration/seed verification on host | FOUND-02, FOUND-03 | Docker socket & port `5432` may require host shell outside sandbox | Start `docker compose up -d`, copy `.env.example` to `.env` & `backend/.env`, run `npm --prefix backend run db:migrate && npm --prefix backend run db:seed`, then `curl http://localhost:5000/api/health` |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
