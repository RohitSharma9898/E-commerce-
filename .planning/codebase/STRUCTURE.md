# Codebase Structure

**Analysis Date:** 2026-12-03

## Directory Layout

```text
E-commerce-/
├── .planning/                  # GSD planning & codebase analysis documents
│   ├── codebase/               # Generated codebase mapping markdown files
│   └── config.json             # GSD workflow configuration
├── backend/                    # Backend workspace (scaffolded; env template only)
│   └── .env.example            # Backend environment variable template
├── frontend/                   # React 19 + Vite 8 + Tailwind v4 storefront SPA
│   ├── public/                 # Static public assets served at root (`/`)
│   ├── src/                    # Frontend application source code
│   │   ├── assets/             # Bundled images and editorial SVG illustrations
│   │   │   └── editorial/      # Curated product, category, and showroom SVGs
│   │   ├── components/         # Reusable UI, layout, and commerce components
│   │   │   ├── commerce/       # Domain commerce components (`ProductCard.jsx`)
│   │   │   ├── layout/         # App shell, navigation, footer, and global overlays
│   │   │   └── ui/             # Design-system primitives & toast provider
│   │   ├── context/            # React Context definitions and providers
│   │   ├── data/               # Static storefront catalog & navigation data
│   │   ├── features/           # Route-level feature modules and sections
│   │   │   ├── catalog/        # Collection browsing route (`CollectionPreviewPage.jsx`)
│   │   │   ├── design-system/  # Token & primitive showcase (`ComponentShowcase.jsx`)
│   │   │   ├── home/           # Storefront landing page and its 6 sections
│   │   │   └── info/           # Maison/About, Contact Concierge, and 404 pages
│   │   ├── hooks/              # Custom React hooks (context consumers & DOM behavior)
│   │   ├── motion/             # Motion transitions, variants, and route wrapper
│   │   ├── styles/             # CSS design token definitions (`tokens.css`)
│   │   ├── utils/              # Pure utility functions (`cn.js`, `currency.js`)
│   │   ├── App.css             # Unused Vite starter stylesheet
│   │   ├── App.jsx             # Root router configuration
│   │   ├── index.css           # Tailwind CSS v4 entry, `@theme inline`, base styles
│   │   └── main.jsx            # React DOM entry point and global providers
│   ├── .env.example            # Frontend environment variable template
│   ├── eslint.config.js        # ESLint 10 flat config (React Hooks + Refresh)
│   ├── index.html              # HTML shell, Google Fonts, pre-paint theme script
│   ├── package.json            # Frontend dependencies and npm scripts
│   └── vite.config.js          # Vite config with React, Tailwind, and `/api` proxy
├── .env.example                # Root environment variable template
├── .gitignore                  # Root git ignore rules
└── docker-compose.yml          # Local PostgreSQL 16 service definition
```

## Directory Purposes

**Root (`./`):**
- Purpose: Monorepo container coordinating infrastructure, environment templates, and sub-projects.
- Contains: Docker Compose database definition, git ignore rules, root env template, and `.planning/` metadata.
- Key files: `docker-compose.yml`, `.env.example`, `.gitignore`.

**`backend/`:**
- Purpose: Reserved workspace for the backend API server (targeted at `http://localhost:5000` by `frontend/vite.config.js`).
- Contains: Environment template only; no server source code or `package.json` exists yet.
- Key files: `backend/.env.example`.

**`frontend/public/`:**
- Purpose: Static assets copied directly to build root without Vite hashing.
- Contains: Site favicon and Vite starter icon sprite.
- Key files: `frontend/public/favicon.svg`, `frontend/public/icons.svg`.

**`frontend/src/assets/`:**
- Purpose: Static media imported as ES modules by components and catalog data.
- Contains: Editorial product/showroom SVGs in `editorial/` plus unused Vite template files (`hero.png`, `react.svg`, `vite.svg`).
- Key files: `frontend/src/assets/editorial/hero-atelier.svg`, `frontend/src/assets/editorial/atelier-showroom.svg`, `frontend/src/assets/editorial/*.svg`.

**`frontend/src/components/ui/`:**
- Purpose: Domain-agnostic accessible UI primitives styled with semantic `--tc-*` tokens.
- Contains: Form controls, buttons, badges, overlays, skeleton loaders, scroll reveal container, and toast notification system.
- Key files: `frontend/src/components/ui/index.js`, `frontend/src/components/ui/Button.jsx`, `frontend/src/components/ui/Drawer.jsx`, `frontend/src/components/ui/Modal.jsx`, `frontend/src/components/ui/Input.jsx`, `frontend/src/components/ui/Badge.jsx`, `frontend/src/components/ui/Skeleton.jsx`, `frontend/src/components/ui/RevealSection.jsx`, `frontend/src/components/ui/ToastProvider.jsx`, `frontend/src/components/ui/toastContext.js`.

**`frontend/src/components/commerce/`:**
- Purpose: Reusable e-commerce display components bound to `StorefrontContext` and INR formatting.
- Contains: Product card with dual-image hover swap, badge, wishlist toggle, and quick-add action.
- Key files: `frontend/src/components/commerce/ProductCard.jsx`.

**`frontend/src/components/layout/`:**
- Purpose: Persistent page chrome and global interactive drawers/modals.
- Contains: Header with mega-menu and mobile drawer, footer, search overlay, cart drawer, wishlist drawer, and `SiteLayout` wrapper.
- Key files: `frontend/src/components/layout/SiteLayout.jsx`, `frontend/src/components/layout/Navbar.jsx`, `frontend/src/components/layout/Footer.jsx`, `frontend/src/components/layout/SearchOverlay.jsx`, `frontend/src/components/layout/CartPlaceholderDrawer.jsx`, `frontend/src/components/layout/WishlistDrawer.jsx`, `frontend/src/components/layout/ScrollToTop.jsx` (unused).

**`frontend/src/context/`:**
- Purpose: Application-wide React Context providers and isolated context objects.
- Contains: Theme and storefront state providers paired with separate context definition modules.
- Key files: `frontend/src/context/StorefrontContext.jsx`, `frontend/src/context/storefront-context.js`, `frontend/src/context/ThemeContext.jsx`, `frontend/src/context/theme-context.js`.

**`frontend/src/data/`:**
- Purpose: Client-side fixture catalog powering collections, search, and navigation menus.
- Contains: Categories, mega-menu taxonomy, editorial image exports, and 8 featured products.
- Key files: `frontend/src/data/catalog.js`.

**`frontend/src/features/`:**
- Purpose: Page-level views and page-specific section components organized by route/domain.
- Contains: `home/` (landing page + 6 sections), `catalog/` (`CollectionPreviewPage.jsx`), `info/` (`AboutPage.jsx`, `ContactPage.jsx`, `NotFoundPage.jsx`), `design-system/` (`ComponentShowcase.jsx`).
- Key files: `frontend/src/features/home/HomePage.jsx`, `frontend/src/features/catalog/CollectionPreviewPage.jsx`, `frontend/src/features/design-system/ComponentShowcase.jsx`.

**`frontend/src/hooks/`:**
- Purpose: Custom hooks for consuming contexts and encapsulating DOM/viewport behavior.
- Contains: Provider consumer hooks and overlay accessibility / intersection observer hooks.
- Key files: `frontend/src/hooks/useStorefront.js`, `frontend/src/hooks/useTheme.js`, `frontend/src/hooks/useToast.js`, `frontend/src/hooks/useOverlayBehavior.js`, `frontend/src/hooks/useScrollReveal.js` (unused).

**`frontend/src/motion/`:**
- Purpose: Centralized animation timing constants, Motion variants, and route-transition wrapper.
- Contains: Spring/easing presets, reusable variant objects, and `AnimatePresence` outlet wrapper.
- Key files: `frontend/src/motion/PageTransition.jsx`, `frontend/src/motion/transitions.js`, `frontend/src/motion/variants.js`.

**`frontend/src/styles/`:**
- Purpose: Raw CSS custom properties for light and dark themes.
- Contains: `--tc-*` surface, ink, border, brand, semantic, typography, shadow, and skeleton variables.
- Key files: `frontend/src/styles/tokens.css`.

**`frontend/src/utils/`:**
- Purpose: Framework-agnostic helper functions.
- Contains: Class name merging and INR paise-to-currency formatting.
- Key files: `frontend/src/utils/cn.js`, `frontend/src/utils/currency.js`.

## Key File Locations

**Entry Points:**
- `frontend/index.html`: HTML document root, Google Fonts links, synchronous theme FOUC-prevention script.
- `frontend/src/main.jsx`: React root mount and global provider tree (`MotionConfig`, `ThemeProvider`, `ToastProvider`, `StorefrontProvider`).
- `frontend/src/App.jsx`: `BrowserRouter` route definitions.

**Configuration:**
- `frontend/package.json`: Dependencies (`react` 19, `react-router` 8, `motion` 14, `gsap`, `lucide-react`, `tailwindcss` 4) and `dev`/`build`/`lint`/`preview` scripts.
- `frontend/vite.config.js`: Vite plugins (`react()`, `tailwindcss()`) and dev server `/api` proxy to `http://localhost:5000`.
- `frontend/eslint.config.js`: Flat ESLint config extending `recommended`, `react-hooks`, and `react-refresh` Vite rules.
- `docker-compose.yml`: PostgreSQL 16 Alpine container (`thrive_cart_postgres`) and persistent volume (`thrive_cart_pgdata`).
- `.env.example`, `backend/.env.example`, `frontend/.env.example`: Environment variable templates (contents not read).

**Core Logic:**
- `frontend/src/context/StorefrontContext.jsx`: Cart, wishlist, and search/cart drawer state logic.
- `frontend/src/context/ThemeContext.jsx`: Light/dark/system theme state and `localStorage` sync.
- `frontend/src/data/catalog.js`: Storefront categories, menu structure, and product catalog items.
- `frontend/src/utils/currency.js`: `formatINR` paise formatter (`en-IN`).

**Testing:**
- Not detected (no test framework, test runner config, or `*.test.*` / `*.spec.*` files exist in the repository).

## Naming Conventions

**Files:**
- React component files: `PascalCase.jsx` (e.g., `ProductCard.jsx`, `HeroSection.jsx`, `ToastProvider.jsx`).
- Non-component JS modules (hooks, utils, data, motion presets): `camelCase.js` (e.g., `useStorefront.js`, `currency.js`, `transitions.js`, `catalog.js`).
- Context object files (separated from `.jsx` providers for `react-refresh`): `kebab-case.js` or `camelCase.js` (`storefront-context.js`, `theme-context.js`, `toastContext.js`).
- Editorial SVG assets: `kebab-case.svg` prefixed by category (`electronics-headphones.svg`, `fashion-overcoat.svg`, `accessories-chrono.svg`, `home-carafe.svg`).

**Directories:**
- All directories use lowercase (`components`, `features`, `hooks`, `motion`, `styles`, `utils`), with hyphenated `kebab-case` for multi-word feature folders (`design-system`).

**Exports & Symbols:**
- Components and hooks use named exports exclusively across `src/` (only `frontend/src/App.jsx` uses a `default` export).
- CSS custom properties use the `--tc-` prefix (`--tc-bg`, `--tc-brand`, `--tc-shadow-md`).
- Product identifiers follow `tc-<cat>-<num>` (`tc-aud-01`) and SKUs follow `TC-<CAT>-<NUM>` (`TC-AUD-904`).

## Where to Add New Code

**New Feature / Page:**
- Primary code: `frontend/src/features/<feature-name>/<PageName>.jsx` (and feature-local section components alongside it, matching `frontend/src/features/home/`).
- Route registration: `frontend/src/App.jsx` inside `<Route element={<SiteLayout />}>` (or outside for full-bleed standalone tools like `/design-system`).
- Tests: Not established yet; co-locate `<ComponentName>.test.jsx` next to source files or configure Vitest when adding a test runner.

**New UI Primitive:**
- Implementation: `frontend/src/components/ui/<PrimitiveName>.jsx` and re-export from `frontend/src/components/ui/index.js`.
- Showcase preview: Add interactive demonstration to `frontend/src/features/design-system/ComponentShowcase.jsx`.

**New Commerce Component:**
- Implementation: `frontend/src/components/commerce/<ComponentName>.jsx`.

**New Context & Hook:**
- Context object: `frontend/src/context/<name>-context.js` (keep `createContext(null)` separate from `.jsx` provider to satisfy `eslint-plugin-react-refresh`).
- Provider component: `frontend/src/context/<Name>Context.jsx` (mount in `frontend/src/main.jsx`).
- Consumer hook: `frontend/src/hooks/use<Name>.js`.

**Utilities & Motion:**
- Shared helpers: `frontend/src/utils/<helper>.js`.
- Animation presets: `frontend/src/motion/transitions.js` and `frontend/src/motion/variants.js`.

**Backend API / Database (Planned):**
- Implementation: `backend/` (ensure server listens on port `5000` with `/api/*` routes to match `frontend/vite.config.js`, backed by the `postgres` service in `docker-compose.yml`).

## Special Directories

**`.planning/`:**
- Purpose: Stores GSD workflow configuration (`config.json`) and codebase analysis documents (`.planning/codebase/`).
- Generated: Partially (codebase docs generated by mapper).
- Committed: Yes.

**`frontend/node_modules/`:**
- Purpose: Installed npm packages for `frontend/`.
- Generated: Yes (`npm install`).
- Committed: No (excluded via `.gitignore` and `frontend/.gitignore`).

**`frontend/dist/`:**
- Purpose: Vite production build output directory (created on `npm run build`).
- Generated: Yes.
- Committed: No (excluded via `.gitignore`, `frontend/.gitignore`, and `frontend/eslint.config.js`).

---

*Structure analysis: 2026-12-03*
