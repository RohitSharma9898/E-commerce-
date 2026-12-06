<!-- GSD:project-start source:PROJECT.md -->
## Project

**Thrive Cart — Luxury E-Commerce Platform**

Thrive Cart is a full-stack luxury e-commerce platform built on top of an existing React 19 + Vite + Tailwind CSS v4 editorial storefront (`frontend/`). It pairs the curated atelier storefront experience with a production-ready Node.js, Express, Prisma, and PostgreSQL 16 backend supporting customer authentication, persistent product/variant catalog management, cart and wishlist synchronization, Razorpay checkout, order lifecycle tracking, and an admin operations dashboard.

**Core Value:** Real customers can browse the luxury storefront, manage persistent bags and wishlists, and complete verified Razorpay purchases backed by authoritative server-side pricing, inventory, and order records—without compromising the existing storefront's editorial design.

### Constraints

- **Preserve existing storefront:** Keep the existing React storefront visual design, typography, token system, and user experience intact—enhance and wire it progressively without rebuilding existing UI from scratch.
- **Backend stack:** Node.js (`v24.18.0`) + Express + Prisma ORM using JavaScript ESM (`"type": "module"`) to align with the frontend's ESM JavaScript conventions (`CONVENTIONS.md`).
- **Database:** PostgreSQL 16 via `docker-compose.yml` and Prisma migrations.
- **Monetary precision:** Store and compute all prices, discounts, shipping thresholds, and totals as integer paise (`pricePaise`, `subtotalPaise`, `totalPaise`) end-to-end; never accept client-submitted prices during checkout.
- **Security:** Authoritative server-side price/stock validation, verified Razorpay HMAC signatures and idempotent webhooks, HttpOnly refresh token cookies, short-lived JWT access tokens, password hashing, `helmet`, strict CORS (`CLIENT_URL`), rate limiting, and schema validation.
- **Phased discipline:** Work phase by phase, preserve existing work, and verify tests/builds/contracts before advancing.
<!-- GSD:project-end -->

<!-- GSD:stack-start source:codebase/STACK.md -->
## Technology Stack

## Languages
- JavaScript (ES Modules, JSX) - All frontend application source in `frontend/src/`, build config in `frontend/vite.config.js`, and lint config in `frontend/eslint.config.js` (`"type": "module"` in `frontend/package.json`)
- CSS (CSS Custom Properties + Tailwind CSS v4 directives) - Design tokens in `frontend/src/styles/tokens.css` and `@theme inline` / `@layer base` styling in `frontend/src/index.css` (legacy template styles remain in `frontend/src/App.css`)
- HTML5 - Single-page app entry shell and inline theme-hydration script in `frontend/index.html`
- YAML - Container orchestration definition in `docker-compose.yml`
- Backend languages - Not yet implemented; `backend/` currently contains only `backend/.env.example`
## Runtime
- Node.js `v24.18.0` (observed in workspace runtime; used for Vite dev/build tooling and ESLint)
- Browser DOM / ESNext runtime - React client application configured with `globals.browser` in `frontend/eslint.config.js`
- Docker / PostgreSQL `16-alpine` - Containerized database service (`thrive_cart_postgres`) defined in `docker-compose.yml`
- npm `11.16.0`
- Lockfile: `present` (`frontend/package-lock.json`, `lockfileVersion: 3`; root `package-lock.json` is an empty stub with `"packages": {}` and no root `package.json`)
## Frameworks
- React `^19.3.1` (`react`, `react-dom` in `frontend/package.json`) - UI rendering with `<StrictMode>` in `frontend/src/main.jsx`
- React Router `^8.5.3` (`react-router` in `frontend/package.json`) - Client-side routing via `<BrowserRouter>`, `<Routes>`, and `<Route>` in `frontend/src/App.jsx`
- Tailwind CSS `^4.3.5` (`tailwindcss` + `@tailwindcss/vite` in `frontend/package.json`) - Utility-first styling integrated via `@import "tailwindcss";` and `@theme inline` in `frontend/src/index.css`
- Not detected - No test runner (`vitest`, `jest`, `playwright`, `cypress`), test scripts, or `*.test.*` / `*.spec.*` files exist in `frontend/package.json` or `frontend/src/`
- Vite `^8.4.0` (`vite` + `@vitejs/plugin-react` `^6.3.0` in `frontend/package.json`) - Dev server (`npm run dev`), production bundler (`npm run build`), and preview server (`npm run preview`) configured in `frontend/vite.config.js`
- ESLint `^10.15.0` (`eslint`, `@eslint/js` `^10.0.1`, `eslint-plugin-react-hooks` `^7.1.1`, `eslint-plugin-react-refresh` `^0.5.8`, `globals` `^17.14.0` in `frontend/package.json`) - Flat config linting for `**/*.{js,jsx}` in `frontend/eslint.config.js`
## Key Dependencies
- `motion` `^14.14.0` (`motion/react` imports) - Page transitions (`frontend/src/motion/PageTransition.jsx`), `MotionConfig` reduced-motion wrapper (`frontend/src/main.jsx`), drawer/modal/toast/card animations (`frontend/src/components/ui/Drawer.jsx`, `frontend/src/components/ui/Modal.jsx`, `frontend/src/components/ui/RevealSection.jsx`, `frontend/src/components/commerce/ProductCard.jsx`), and centralized easing/variant tokens (`frontend/src/motion/transitions.js`, `frontend/src/motion/variants.js`)
- `gsap` `^3.15.1` - Installed in `frontend/package.json` for scroll/hero choreography (currently declared as a dependency; `frontend/src/hooks/useScrollReveal.js` uses `IntersectionObserver` ahead of GSAP integration)
- `lucide-react` `^1.82.0` - Iconography across navigation, storefront actions, drawers, and info pages (e.g., `frontend/src/components/layout/Navbar.jsx`, `frontend/src/features/home/HeroSection.jsx`, `frontend/src/components/ui/ToastProvider.jsx`)
- `@types/react` `^19.3.0` and `@types/react-dom` `^19.3.0` - Type declaration packages in `frontend/package.json` `devDependencies` (editor/IDE type support for JS/JSX; TypeScript compiler is not configured)
- `postgres:16-alpine` (Docker image in `docker-compose.yml`) - Local PostgreSQL database container with `pg_isready` healthcheck and persistent volume `thrive_cart_pgdata`
## Configuration
- Root template: `.env.example` defines PostgreSQL Docker Compose variables (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`)
- Backend template: `backend/.env.example` defines planned API server and integration variables (`NODE_ENV`, `PORT`, `CLIENT_URL`, `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `PAYMENT_PROVIDER`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`)
- Frontend template: `frontend/.env.example` defines Vite client variables (`VITE_APP_NAME`, `VITE_API_URL`, `VITE_RAZORPAY_KEY_ID`); no `import.meta.env` usage exists in `frontend/src/` yet
- Active `.env` files: None present in root, `backend/`, or `frontend/`; `.gitignore` ignores `.env` and `.env.*` while tracking `!.env.example`
- `frontend/vite.config.js` - Enables `@vitejs/plugin-react` and `@tailwindcss/vite`, binds dev server to port `5173`, and proxies `/api` requests to `http://localhost:5000` (`changeOrigin: true`)
- `frontend/eslint.config.js` - ESLint flat config ignoring `dist`, extending `@eslint/js` recommended, `eslint-plugin-react-hooks` flat recommended, and `eslint-plugin-react-refresh` Vite rules
- `frontend/index.html` - Loads Google Fonts (`Cormorant Garamond`, `Inter`, `JetBrains Mono`, `Plus Jakarta Sans`) and runs a pre-paint inline script reading `localStorage.getItem('thrive-cart-theme')`
## Platform Requirements
- Node.js (current environment `v24.18.0`) and npm (`11.16.0`) inside `frontend/` (`npm run dev`, `npm run lint`, `npm run build`)
- Docker Engine with Docker Compose (`docker-compose.yml`) for running local PostgreSQL 16 (`postgres:16-alpine`)
- Modern browser with ES module, CSS custom properties, `Intl.NumberFormat('en-IN')`, `IntersectionObserver`, and `localStorage` support (`frontend/src/utils/currency.js`, `frontend/src/hooks/useScrollReveal.js`, `frontend/src/context/ThemeContext.jsx`)
- Static SPA bundle target (`frontend/dist/` produced by `vite build`, ignored in `frontend/.gitignore` and `.gitignore`); no Dockerfile or hosting manifest is currently configured in the repository
- Planned backend API runtime on `PORT=5000` connecting to PostgreSQL (`DATABASE_URL`) as indicated by `backend/.env.example` and the `/api` proxy in `frontend/vite.config.js`
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

## Naming Patterns
- React components and context providers use `PascalCase.jsx`: `frontend/src/components/ui/Button.jsx`, `frontend/src/components/commerce/ProductCard.jsx`, `frontend/src/context/StorefrontContext.jsx`, `frontend/src/features/home/HomePage.jsx`, `frontend/src/motion/PageTransition.jsx`.
- Custom hooks use `camelCase.js` prefixed with `use`: `frontend/src/hooks/useStorefront.js`, `frontend/src/hooks/useTheme.js`, `frontend/src/hooks/useToast.js`, `frontend/src/hooks/useOverlayBehavior.js`, `frontend/src/hooks/useScrollReveal.js`.
- Context objects are separated from their `.jsx` providers in plain `.js` files to satisfy React Fast Refresh (`eslint-plugin-react-refresh`): `frontend/src/context/storefront-context.js`, `frontend/src/context/theme-context.js` (`kebab-case.js`), and `frontend/src/components/ui/toastContext.js` (`camelCase.js`). Match the folder convention (`kebab-case.js` in `frontend/src/context/`).
- Utilities, data catalogs, and motion configuration use `camelCase.js`: `frontend/src/utils/cn.js`, `frontend/src/utils/currency.js`, `frontend/src/data/catalog.js`, `frontend/src/motion/transitions.js`, `frontend/src/motion/variants.js`.
- Stylesheets and editorial SVG assets use `lowercase` / `kebab-case`: `frontend/src/styles/tokens.css`, `frontend/src/assets/editorial/hero-atelier.svg`, `frontend/src/assets/editorial/accessories-chrono.svg`.
- Use `PascalCase` for React function components and providers (`Button`, `ProductCard`, `StorefrontProvider`, `CollectionPreviewPage`).
- Use `camelCase` for utility functions (`cn`, `formatINR`), custom hooks (`useStorefront`, `useOverlayBehavior`), internal helpers (`getSystemTheme`, `getInitialTheme`), and event handlers (`handleSubmit`, `handleChange`, `handleQuickAdd`, `closeSearch`).
- Use `camelCase` for state, props, refs, and local values (`cartItems`, `wishlistIds`, `isCartOpen`, `resolvedTheme`, `panelRef`, `justAdded`).
- Prefix boolean flags and state with `is`, `has`, `show`, or past-tense verbs (`isOpen`, `isLoading`, `isScrolled`, `isWishlisted`, `justAdded`, `subscribed`, `showDecimals`).
- Use `UPPER_SNAKE_CASE` for module-level configuration maps, constants, catalog arrays, and motion presets (`VARIANT_CLASSES`, `SIZE_CLASSES`, `VARIANT_CONFIG`, `STORAGE_KEY`, `FREE_SHIPPING_THRESHOLD_PAISE`, `CATEGORIES`, `FEATURED_PRODUCTS`, `LUXURY_EASE`, `DRAWER_SPRING`).
- Suffix integer monetary variables/fields in paise with `Paise` (`pricePaise`, `compareAtPaise`, `cartSubtotalPaise`, `remainingPaise`).
- Prefix CSS design tokens in `frontend/src/styles/tokens.css` with `--tc-` (`--tc-bg`, `--tc-surface`, `--tc-brand`, `--tc-font-serif`) and expose them to Tailwind CSS v4 via `@theme inline` in `frontend/src/index.css`.
- Codebase is plain ES Module JavaScript (`"type": "module"` in `frontend/package.json`) with JSX; no TypeScript (`tsconfig.json`) or `PropTypes` runtime validation is used.
- `@types/react` and `@types/react-dom` are present in `frontend/package.json` `devDependencies` for IDE IntelliSense, and shared utilities document parameter/return shapes with JSDoc (`frontend/src/utils/cn.js`, `frontend/src/utils/currency.js`).
## Code Style
- No Prettier (`.prettierrc*`), Biome, or `.editorconfig` file is configured.
- Follow the formatting consistently applied across `frontend/src/`:
- ESLint `^10.15.0` flat config in `frontend/eslint.config.js`.
- Run `npm run lint` inside `frontend/` (`eslint .`).
- Active rulesets in `frontend/eslint.config.js`:
- Ignores `dist`, targets `**/*.{js,jsx}`, enables `globals.browser`, and parses JSX via `parserOptions.ecmaFeatures.jsx = true`.
- Because `react-refresh/only-export-components` is active, never export non-component values (such as `createContext()` objects or hook functions) from `.jsx` component/provider files; place context objects in separate `.js` files and hooks in `frontend/src/hooks/`.
## Import Organization
- None configured (`frontend/vite.config.js` defines no `resolve.alias`). Use relative imports (`./`, `../`, `../../`).
- Omit `.js`/`.jsx` extensions on internal imports (only `frontend/src/main.jsx` includes explicit `.jsx` extensions for `./context/StorefrontContext.jsx`, `./context/ThemeContext.jsx`, and `./App.jsx`).
## Error Handling
- **Context boundary guards:** Every context consumer hook checks for `null` context and throws a descriptive `Error` (`frontend/src/hooks/useStorefront.js`, `frontend/src/hooks/useTheme.js`, `frontend/src/hooks/useToast.js`):
- **Browser API & SSR guards:** Guard `window` and `IntersectionObserver` availability before accessing DOM/media APIs (`frontend/src/context/ThemeContext.jsx`, `frontend/src/hooks/useScrollReveal.js`), and wrap `localStorage.setItem` in `try/catch` to ignore storage restrictions (`frontend/src/context/ThemeContext.jsx`).
- **Form validation:** Forms use `noValidate` with controlled state, a `validate()` function returning a field-keyed `errors` object, per-field error clearing on change, and `role="alert"` inline messages via `Input` (`frontend/src/features/info/ContactPage.jsx`, `frontend/src/features/home/NewsletterSection.jsx`).
- **User feedback:** Action confirmations and interactive status messages use `useToast().toast({ title, description, variant })` (`frontend/src/context/StorefrontContext.jsx`, `frontend/src/components/layout/CartPlaceholderDrawer.jsx`).
- **Error boundaries / API handling:** Not yet implemented; no React `ErrorBoundary` or HTTP client exists in `frontend/src/` or `backend/`.
## Logging
- Do not leave `console.log` statements in UI or context modules.
- Surface user-relevant events through `ToastProvider` (`frontend/src/components/ui/ToastProvider.jsx`).
## Comments
- Keep comments minimal; use them to explain non-obvious invariants or browser workarounds (e.g., `// Ignore storage failures in restricted browsing contexts` in `frontend/src/context/ThemeContext.jsx`, or section markers like `{/* Desktop Mega Menu */}` in `frontend/src/components/layout/Navbar.jsx`).
- Use concise JSDoc blocks on shared utility functions, custom hooks, and behavioral wrappers:
## Function Design
- Components are focused and generally 25–180 lines (`Button.jsx`, `Drawer.jsx`, `ProductCard.jsx`, `CartPlaceholderDrawer.jsx`), with larger showcase/navigation files (`Navbar.jsx`, `ComponentShowcase.jsx`) structured via static config arrays at module top.
- Destructure component props in the function signature with explicit defaults (`variant = 'primary'`, `size = 'md'`, `className = ''`, `...props`), forwarding remaining DOM/ARIA attributes via `{...props}` (`frontend/src/components/ui/Button.jsx`, `frontend/src/components/ui/Input.jsx`, `frontend/src/components/ui/Badge.jsx`).
- Use an options object with defaults for multi-argument utilities and hooks (`formatINR(paise, { showDecimals = false } = {})`, `useScrollReveal({ threshold = 0.14, rootMargin = '0px 0px -40px 0px' } = {})`).
- Look up variant/size classes via module-level maps with a safe fallback (`VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary`) and compose classes with `cn()`.
- Components return JSX (or `createPortal(..., document.body)` for overlays in `frontend/src/components/ui/Modal.jsx` and `frontend/src/components/ui/Drawer.jsx`, or `null` for side-effect-only components like `frontend/src/components/layout/ScrollToTop.jsx`).
- Context providers wrap callbacks in `useCallback` and memoize context value objects with `useMemo` (`frontend/src/context/StorefrontContext.jsx`).
- Effect hooks always clean up timers, event listeners, `requestAnimationFrame`, and `IntersectionObserver` instances in their return cleanup function (`frontend/src/hooks/useOverlayBehavior.js`, `frontend/src/components/ui/ToastProvider.jsx`, `frontend/src/components/commerce/ProductCard.jsx`).
## Module Design
- Prefer named exports everywhere (`export function Button`, `export const FEATURED_PRODUCTS`, `export const pageVariants`).
- `frontend/src/App.jsx` is the only default export (`export default App`), consumed by `frontend/src/main.jsx`.
- Used only for shared UI primitives at `frontend/src/components/ui/index.js` (`Badge`, `Button`, `Drawer`, `Input`, `Modal`, `ProductCardSkeleton`, `Skeleton`, `ToastProvider`).
- All other directories (`hooks/`, `context/`, `utils/`, `motion/`, `features/`, `components/layout/`, `components/commerce/`) are imported directly by module file path rather than through `index.js` barrels.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

## System Overview
```text
```
## Component Responsibilities
| Component | Responsibility | File |
|-----------|----------------|------|
| Client Bootstrap | Mounts React 19 root and wraps app in motion, theme, toast, and storefront providers | `frontend/src/main.jsx` |
| Route Table | Maps storefront routes under `SiteLayout` and standalone `/design-system` | `frontend/src/App.jsx` |
| Storefront Shell | Composes sticky `Navbar`, animated `PageTransition` outlet, `Footer`, `SearchOverlay`, `CartPlaceholderDrawer`, and `WishlistDrawer` | `frontend/src/components/layout/SiteLayout.jsx` |
| Storefront State | Holds in-memory cart items, wishlist IDs, drawer/search modal open flags, and derived totals | `frontend/src/context/StorefrontContext.jsx` |
| Theme State | Resolves `light` / `dark` / `system` preference, persists to `localStorage`, and toggles `.dark` + `data-theme` on `<html>` | `frontend/src/context/ThemeContext.jsx` |
| Toast Queue | Manages transient notification queue (`aria-live="polite"`) and auto-dismiss timers | `frontend/src/components/ui/ToastProvider.jsx` |
| Static Catalog | Provides curated categories, mega-menu groupings, editorial media imports, and 8 featured products with integer paise pricing | `frontend/src/data/catalog.js` |
| UI Primitives | Accessible `Button`, `Badge`, `Input`, `Modal`, `Drawer`, `Skeleton`, and `RevealSection` built on Tailwind v4 tokens | `frontend/src/components/ui/index.js` |
| Motion System | Shared easing curves, springs, variants, and route-level `AnimatePresence` transitions | `frontend/src/motion/PageTransition.jsx` |
| Database Infra | Provisions local PostgreSQL 16 Alpine container (`thrive_cart_postgres`) for upcoming backend phases | `docker-compose.yml` |
## Pattern Overview
- **Context + Custom Hook State Layer:** Global state is split into focused React Context providers (`ThemeProvider`, `ToastProvider`, `StorefrontProvider`) consumed exclusively through validating hooks (`useTheme`, `useToast`, `useStorefront`) that throw if called outside their provider.
- **Token-Driven Semantic Styling:** Design tokens are declared as CSS custom properties (`--tc-*`) in `frontend/src/styles/tokens.css` and mapped into Tailwind CSS v4 utilities via `@theme inline` in `frontend/src/index.css`.
- **Feature-Based Page Composition:** Route views are grouped by domain under `frontend/src/features/` (`home`, `catalog`, `info`, `design-system`) and compose shared UI primitives from `frontend/src/components/ui/` and commerce components from `frontend/src/components/commerce/`.
- **Integer Paise Currency Representation:** All monetary values in catalog data and cart calculations are stored as integer paise (`pricePaise`, `compareAtPaise`) and formatted at render time via `formatINR` (`frontend/src/utils/currency.js`).
- **API Proxy Readiness:** `frontend/vite.config.js` proxies `/api` requests to `http://localhost:5000`, while `backend/` currently holds only `backend/.env.example` and no backend runtime code exists yet.
## Layers
- Purpose: Initialize document theme before first paint, mount React 19 `StrictMode`, configure `MotionConfig` (`reducedMotion="user"`), and establish provider hierarchy.
- Location: `frontend/index.html`, `frontend/src/main.jsx`, `frontend/src/App.jsx`
- Contains: Pre-render inline theme script, root provider nesting, and `BrowserRouter` `<Routes>` definitions.
- Depends on: `react-router`, `motion/react`, `ThemeProvider`, `ToastProvider`, `StorefrontProvider`.
- Used by: Browser runtime.
- Purpose: Provide persistent chrome (header, mega-menu, mobile drawer, footer) and global overlays (search modal, cart drawer, wishlist drawer) around route pages.
- Location: `frontend/src/components/layout/` (`SiteLayout.jsx`, `Navbar.jsx`, `Footer.jsx`, `SearchOverlay.jsx`, `CartPlaceholderDrawer.jsx`, `WishlistDrawer.jsx`)
- Contains: Scroll-reactive transparent/glass header, navigation links, overlay orchestration.
- Depends on: `StorefrontContext`, `ThemeContext`, `ToastProvider`, `PageTransition`, `data/catalog.js`, `components/ui/`.
- Used by: `frontend/src/App.jsx` layout route (`<Route element={<SiteLayout />}>`).
- Purpose: Render domain pages and multi-section landing experiences.
- Location: `frontend/src/features/` (`home/`, `catalog/`, `info/`, `design-system/`)
- Contains: `HomePage.jsx` (6 composed sections), `CollectionPreviewPage.jsx`, `AboutPage.jsx`, `ContactPage.jsx`, `NotFoundPage.jsx`, `ComponentShowcase.jsx`.
- Depends on: `components/commerce/ProductCard.jsx`, `components/ui/`, `data/catalog.js`, `hooks/`, `utils/`.
- Used by: `frontend/src/App.jsx` route definitions.
- Purpose: Provide reusable, accessible interface building blocks and product display cards.
- Location: `frontend/src/components/ui/` and `frontend/src/components/commerce/ProductCard.jsx`
- Contains: `Button`, `Badge`, `Input`, `Modal`, `Drawer`, `Skeleton`, `ProductCardSkeleton`, `RevealSection`, `ToastProvider`, `ProductCard`.
- Depends on: `hooks/useOverlayBehavior.js`, `motion/transitions.js`, `motion/variants.js`, `utils/cn.js`, `utils/currency.js`, `lucide-react`.
- Used by: Feature pages and layout overlays.
- Purpose: Centralize client state, DOM overlay accessibility behavior, and animation presets.
- Location: `frontend/src/context/`, `frontend/src/hooks/`, `frontend/src/motion/`
- Contains: Context definitions separated from provider components (`storefront-context.js`, `theme-context.js`, `toastContext.js`), consumer hooks, `useOverlayBehavior.js`, `PageTransition.jsx`, `transitions.js`, `variants.js`.
- Depends on: React hooks, `react-router`, `motion/react`, `window.localStorage`, `window.matchMedia`.
- Used by: All interactive components and pages.
- Purpose: Supply curated catalog data, category metadata, and bundled editorial SVG artwork while backend APIs are unbuilt.
- Location: `frontend/src/data/catalog.js`, `frontend/src/assets/editorial/`
- Contains: `EDITORIAL_MEDIA`, `CATEGORIES`, `MEGA_MENU_GROUPS`, `FEATURED_PRODUCTS`, and SVG illustrations.
- Depends on: Vite static asset imports.
- Used by: `Navbar.jsx`, `Footer.jsx`, `SearchOverlay.jsx`, `WishlistDrawer.jsx`, `CollectionPreviewPage.jsx`, and `features/home/` sections.
## Data Flow
### Primary Request Path (Cart & Wishlist Interaction)
### Route Navigation & Page Transition Flow
### Theme Resolution Flow
- All commerce state (`cartItems`, `wishlistIds`, `isCartOpen`, `isSearchOpen`) is volatile in-memory React state inside `StorefrontProvider` (`frontend/src/context/StorefrontContext.jsx`); `isWishlistOpen` is local component state inside `SiteLayout` (`frontend/src/components/layout/SiteLayout.jsx:10`).
- Only theme preference is persisted (`localStorage` key `'thrive-cart-theme'`).
- Forms in `NewsletterSection` (`frontend/src/features/home/NewsletterSection.jsx:14-31`) and `ContactPage` (`frontend/src/features/info/ContactPage.jsx:50-68`) manage local component state and simulate submission client-side with `window.setTimeout` and toast feedback.
## Key Abstractions
- Purpose: Single client-side state facade for shopping bag items, wishlist IDs, and overlay visibility.
- Examples: `frontend/src/context/StorefrontContext.jsx`, `frontend/src/context/storefront-context.js`, `frontend/src/hooks/useStorefront.js`
- Pattern: Context creation isolated in a `.js` file from the `.jsx` provider for Vite React Refresh compatibility, paired with a guard hook throwing on null context.
- Purpose: Standardizes Escape-key dismissal, `document.body` scroll locking, initial focus placement, focus restoration on close, and `document.body` React portals.
- Examples: `frontend/src/components/ui/Modal.jsx`, `frontend/src/components/ui/Drawer.jsx`, `frontend/src/hooks/useOverlayBehavior.js`
- Pattern: Portal (`createPortal(..., document.body)`) + `AnimatePresence` + shared lifecycle hook (`useOverlayBehavior`).
- Purpose: Decouple component Tailwind utility classes (`bg-surface`, `text-ink`, `text-brand`) from light/dark palette definitions.
- Examples: `frontend/src/styles/tokens.css`, `frontend/src/index.css`
- Pattern: Raw `--tc-*` custom properties in `:root` / `.dark` mapped into Tailwind v4 `@theme inline` color, font, and shadow tokens.
## Entry Points
- Location: `frontend/index.html`
- Triggers: Initial page load (Vite dev server on port `5173` or static `dist/` build).
- Responsibilities: Loads Google Fonts, executes synchronous theme initialization script, mounts `/src/main.jsx`.
- Location: `frontend/src/main.jsx`
- Triggers: Imported as ES module from `frontend/index.html`.
- Responsibilities: Creates React root on `#root`, configures `MotionConfig`, mounts `ThemeProvider`, `ToastProvider`, `StorefrontProvider`, and `App`.
- Location: `frontend/src/App.jsx`
- Triggers: Rendered by `frontend/src/main.jsx`.
- Responsibilities: Declares client-side routes (`/`, `/collections`, `/collections/:categorySlug`, `/about`, `/contact`, `/design-system`, `*`).
## Architectural Constraints
- **Single-threaded browser runtime:** All state, filtering, search, and form workflows run synchronously or via browser timers (`setTimeout`, `requestAnimationFrame`) in the React client; no Web Workers or backend services exist yet.
- **React Refresh ESLint constraint:** `eslint-plugin-react-refresh` (`frontend/eslint.config.js:14`) requires component files to export only React components, forcing `createContext()` calls into separate `.js` files (`storefront-context.js`, `theme-context.js`, `toastContext.js`).
- **Volatile commerce state:** `StorefrontContext` has no persistence or server sync, so refreshing the browser clears `cartItems` and `wishlistIds`.
- **Unimplemented backend boundary:** `frontend/vite.config.js:10-15` proxies `/api` to `http://localhost:5000`, and `docker-compose.yml` defines PostgreSQL 16, but `backend/` contains only `backend/.env.example`.
## Anti-Patterns
### Hardcoded Colors Bypassing Semantic Tokens
### Direct Static Catalog Coupling in Overlays and Duplicated Sample Data
### Unused Template & Superseded Modules Left in Active Source Tree
## Error Handling
- **Context hook guards:** `useStorefront`, `useTheme`, and `useToast` (`frontend/src/hooks/`) throw explicit `Error` instances if invoked outside their respective providers.
- **Form validation:** `NewsletterSection.jsx` (`:18-21`) and `ContactPage.jsx` (`:38-56`) perform synchronous field validation, store field error strings in local state, and render `role="alert"` messages (with `aria-invalid` / `aria-describedby` in `Input.jsx`).
- **Storage resilience:** `ThemeContext.jsx` (`:44-48`) and `frontend/index.html` (`:26`) wrap `localStorage` access in `try/catch` blocks so restricted browsing contexts do not crash the app.
- **404 fallback:** Unmatched client routes render `NotFoundPage` (`frontend/src/features/info/NotFoundPage.jsx`) via `<Route path="*" element={<NotFoundPage />} />` in `frontend/src/App.jsx:21`.
- **No React ErrorBoundary:** No top-level React ErrorBoundary or global API error interceptor is implemented yet.
## Cross-Cutting Concerns
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
