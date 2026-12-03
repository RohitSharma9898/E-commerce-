# External Integrations

**Analysis Date:** 2026-12-03

## APIs & External Services

**Payments (Planned / Configured in Env Templates):**
- Razorpay (sandbox/test mode) - Planned checkout and payment processing referenced in `backend/.env.example`, `frontend/.env.example`, `frontend/src/components/layout/CartPlaceholderDrawer.jsx`, and `frontend/src/components/layout/Footer.jsx`
  - SDK/Client: None installed yet in `frontend/package.json`; no `backend/package.json` exists yet
  - Auth: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` (`backend/.env.example`), `VITE_RAZORPAY_KEY_ID` (`frontend/.env.example`)

**Typography / CDN Assets:**
- Google Fonts - Runtime stylesheet and font preconnect in `frontend/index.html` for `Cormorant Garamond`, `Inter`, `JetBrains Mono`, and `Plus Jakarta Sans` (`https://fonts.googleapis.com`, `https://fonts.gstatic.com`)
  - SDK/Client: Browser `<link>` tags in `frontend/index.html`
  - Auth: None (public CDN)

**Backend API Proxy (Configured, Not Yet Implemented):**
- Local `/api` backend target - `frontend/vite.config.js` proxies `/api` to `http://localhost:5000` (`changeOrigin: true`), and `frontend/.env.example` declares `VITE_API_URL=/api`. No `fetch()` or HTTP client calls exist in `frontend/src/` yet; catalog data is statically imported from `frontend/src/data/catalog.js`, and newsletter/contact forms in `frontend/src/features/home/NewsletterSection.jsx` and `frontend/src/features/info/ContactPage.jsx` operate purely in client state.

## Data Storage

**Databases:**
- PostgreSQL `16-alpine` (Docker Compose service `postgres` / `thrive_cart_postgres` in `docker-compose.yml`)
  - Connection: `DATABASE_URL` in `backend/.env.example` (matching `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT` in `.env.example` and `docker-compose.yml`), persistent named volume `thrive_cart_pgdata`
  - Client: Not yet installed; `backend/` contains no application code, ORM, or migrations yet

**File Storage:**
- Local bundled assets only - Editorial SVGs and images live under `frontend/src/assets/` (`frontend/src/assets/editorial/*.svg`, `frontend/src/assets/hero.png`) and `frontend/public/` (`favicon.svg`, `icons.svg`)

**Caching:**
- None (no Redis or server cache service; frontend persists only theme preference in browser `localStorage` under key `thrive-cart-theme` in `frontend/src/context/ThemeContext.jsx` and `frontend/index.html`, while cart and wishlist state live in React state inside `frontend/src/context/StorefrontContext.jsx`)

## Authentication & Identity

**Auth Provider:**
- Custom JWT (Planned) - `backend/.env.example` configures `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, and `JWT_REFRESH_EXPIRES_IN`
  - Implementation: Not yet implemented; no auth routes, token middleware, or login views exist in `backend/` or `frontend/src/`

## Monitoring & Observability

**Error Tracking:**
- None - No error tracking SDK (e.g., Sentry) is installed or configured

**Logs:**
- Default container stdout/stderr and browser console only; no structured logging library is configured

## CI/CD & Deployment

**Hosting:**
- Local Docker Compose for PostgreSQL (`docker-compose.yml`) and Vite dev/build for frontend (`frontend/package.json`); no cloud hosting or production deployment manifests exist

**CI Pipeline:**
- None (no `.github/workflows/` or other CI configuration files present)

## Environment Configuration

**Required env vars:**
- Root / Docker Compose (`.env.example`, `docker-compose.yml`): `POSTGRES_USER`, `POSTGRES_PASSWORD` (required by compose interpolation), `POSTGRES_DB`, `POSTGRES_PORT`
- Backend (`backend/.env.example`): `NODE_ENV`, `PORT`, `CLIENT_URL`, `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `PAYMENT_PROVIDER`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- Frontend (`frontend/.env.example`): `VITE_APP_NAME`, `VITE_API_URL`, `VITE_RAZORPAY_KEY_ID`

**Secrets location:**
- Local gitignored `.env` files at project root (`.env`), `backend/.env`, and `frontend/.env` (excluded via `.gitignore` rules `.env` and `.env.*`, with `!.env.example` exceptions; none of the `.env` files are currently present on disk)

## Webhooks & Callbacks

**Incoming:**
- None implemented yet (`RAZORPAY_WEBHOOK_SECRET` is reserved in `backend/.env.example` for future Razorpay webhook verification)

**Outgoing:**
- None

---

*Integration audit: 2026-12-03*
