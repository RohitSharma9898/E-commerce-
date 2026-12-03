# Technology Stack

**Analysis Date:** 2026-12-03

## Languages

**Primary:**
- JavaScript (ES Modules, JSX) - All frontend application source in `frontend/src/`, build config in `frontend/vite.config.js`, and lint config in `frontend/eslint.config.js` (`"type": "module"` in `frontend/package.json`)

**Secondary:**
- CSS (CSS Custom Properties + Tailwind CSS v4 directives) - Design tokens in `frontend/src/styles/tokens.css` and `@theme inline` / `@layer base` styling in `frontend/src/index.css` (legacy template styles remain in `frontend/src/App.css`)
- HTML5 - Single-page app entry shell and inline theme-hydration script in `frontend/index.html`
- YAML - Container orchestration definition in `docker-compose.yml`
- Backend languages - Not yet implemented; `backend/` currently contains only `backend/.env.example`

## Runtime

**Environment:**
- Node.js `v24.18.0` (observed in workspace runtime; used for Vite dev/build tooling and ESLint)
- Browser DOM / ESNext runtime - React client application configured with `globals.browser` in `frontend/eslint.config.js`
- Docker / PostgreSQL `16-alpine` - Containerized database service (`thrive_cart_postgres`) defined in `docker-compose.yml`

**Package Manager:**
- npm `11.16.0`
- Lockfile: `present` (`frontend/package-lock.json`, `lockfileVersion: 3`; root `package-lock.json` is an empty stub with `"packages": {}` and no root `package.json`)

## Frameworks

**Core:**
- React `^19.3.1` (`react`, `react-dom` in `frontend/package.json`) - UI rendering with `<StrictMode>` in `frontend/src/main.jsx`
- React Router `^8.5.3` (`react-router` in `frontend/package.json`) - Client-side routing via `<BrowserRouter>`, `<Routes>`, and `<Route>` in `frontend/src/App.jsx`
- Tailwind CSS `^4.3.5` (`tailwindcss` + `@tailwindcss/vite` in `frontend/package.json`) - Utility-first styling integrated via `@import "tailwindcss";` and `@theme inline` in `frontend/src/index.css`

**Testing:**
- Not detected - No test runner (`vitest`, `jest`, `playwright`, `cypress`), test scripts, or `*.test.*` / `*.spec.*` files exist in `frontend/package.json` or `frontend/src/`

**Build/Dev:**
- Vite `^8.4.0` (`vite` + `@vitejs/plugin-react` `^6.3.0` in `frontend/package.json`) - Dev server (`npm run dev`), production bundler (`npm run build`), and preview server (`npm run preview`) configured in `frontend/vite.config.js`
- ESLint `^10.15.0` (`eslint`, `@eslint/js` `^10.0.1`, `eslint-plugin-react-hooks` `^7.1.1`, `eslint-plugin-react-refresh` `^0.5.8`, `globals` `^17.14.0` in `frontend/package.json`) - Flat config linting for `**/*.{js,jsx}` in `frontend/eslint.config.js`

## Key Dependencies

**Critical:**
- `motion` `^14.14.0` (`motion/react` imports) - Page transitions (`frontend/src/motion/PageTransition.jsx`), `MotionConfig` reduced-motion wrapper (`frontend/src/main.jsx`), drawer/modal/toast/card animations (`frontend/src/components/ui/Drawer.jsx`, `frontend/src/components/ui/Modal.jsx`, `frontend/src/components/ui/RevealSection.jsx`, `frontend/src/components/commerce/ProductCard.jsx`), and centralized easing/variant tokens (`frontend/src/motion/transitions.js`, `frontend/src/motion/variants.js`)
- `gsap` `^3.15.1` - Installed in `frontend/package.json` for scroll/hero choreography (currently declared as a dependency; `frontend/src/hooks/useScrollReveal.js` uses `IntersectionObserver` ahead of GSAP integration)
- `lucide-react` `^1.82.0` - Iconography across navigation, storefront actions, drawers, and info pages (e.g., `frontend/src/components/layout/Navbar.jsx`, `frontend/src/features/home/HeroSection.jsx`, `frontend/src/components/ui/ToastProvider.jsx`)

**Infrastructure:**
- `@types/react` `^19.3.0` and `@types/react-dom` `^19.3.0` - Type declaration packages in `frontend/package.json` `devDependencies` (editor/IDE type support for JS/JSX; TypeScript compiler is not configured)
- `postgres:16-alpine` (Docker image in `docker-compose.yml`) - Local PostgreSQL database container with `pg_isready` healthcheck and persistent volume `thrive_cart_pgdata`

## Configuration

**Environment:**
- Root template: `.env.example` defines PostgreSQL Docker Compose variables (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`)
- Backend template: `backend/.env.example` defines planned API server and integration variables (`NODE_ENV`, `PORT`, `CLIENT_URL`, `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `PAYMENT_PROVIDER`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`)
- Frontend template: `frontend/.env.example` defines Vite client variables (`VITE_APP_NAME`, `VITE_API_URL`, `VITE_RAZORPAY_KEY_ID`); no `import.meta.env` usage exists in `frontend/src/` yet
- Active `.env` files: None present in root, `backend/`, or `frontend/`; `.gitignore` ignores `.env` and `.env.*` while tracking `!.env.example`

**Build:**
- `frontend/vite.config.js` - Enables `@vitejs/plugin-react` and `@tailwindcss/vite`, binds dev server to port `5173`, and proxies `/api` requests to `http://localhost:5000` (`changeOrigin: true`)
- `frontend/eslint.config.js` - ESLint flat config ignoring `dist`, extending `@eslint/js` recommended, `eslint-plugin-react-hooks` flat recommended, and `eslint-plugin-react-refresh` Vite rules
- `frontend/index.html` - Loads Google Fonts (`Cormorant Garamond`, `Inter`, `JetBrains Mono`, `Plus Jakarta Sans`) and runs a pre-paint inline script reading `localStorage.getItem('thrive-cart-theme')`

## Platform Requirements

**Development:**
- Node.js (current environment `v24.18.0`) and npm (`11.16.0`) inside `frontend/` (`npm run dev`, `npm run lint`, `npm run build`)
- Docker Engine with Docker Compose (`docker-compose.yml`) for running local PostgreSQL 16 (`postgres:16-alpine`)
- Modern browser with ES module, CSS custom properties, `Intl.NumberFormat('en-IN')`, `IntersectionObserver`, and `localStorage` support (`frontend/src/utils/currency.js`, `frontend/src/hooks/useScrollReveal.js`, `frontend/src/context/ThemeContext.jsx`)

**Production:**
- Static SPA bundle target (`frontend/dist/` produced by `vite build`, ignored in `frontend/.gitignore` and `.gitignore`); no Dockerfile or hosting manifest is currently configured in the repository
- Planned backend API runtime on `PORT=5000` connecting to PostgreSQL (`DATABASE_URL`) as indicated by `backend/.env.example` and the `/api` proxy in `frontend/vite.config.js`

---

*Stack analysis: 2026-12-03*
