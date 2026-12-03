<!-- refreshed: 2026-12-03 -->
# Architecture

**Analysis Date:** 2026-12-03

## System Overview

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Browser / Client Entry (`frontend/index.html`)       │
│  Pre-paint theme script + Google Fonts + `#root` -> `src/main.jsx`      │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  Global Providers (`frontend/src/main.jsx`)             │
│  MotionConfig -> ThemeProvider -> ToastProvider -> StorefrontProvider   │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                   Router & Shell (`frontend/src/App.jsx`)               │
├────────────────────────────────────┬────────────────────────────────────┤
│   Standalone Showcase Route        │   Main Storefront Shell            │
│   `/design-system`                 │   `SiteLayout` (`PageTransition`)  │
│   `ComponentShowcase.jsx`          │   Navbar + Outlet + Drawers/Modal  │
└────────────────────────────────────┴─────────────────┬──────────────────┘
                                                       │
          ┌────────────────────────┬───────────────────┴──────────────────┐
          ▼                        ▼                                      ▼
┌──────────────────┐    ┌─────────────────────┐               ┌──────────────────────┐
│  Feature Pages   │    │  Commerce & UI      │               │  Static Catalog      │
│  `src/features/` │    │  `src/components/`  │               │  `src/data/catalog`  │
└──────────────────┘    └─────────────────────┘               └──────────────────────┘
                                     │
                                     ▼  (Planned / Vite proxy configured at `/api`)
┌─────────────────────────────────────────────────────────────────────────┐
│  Backend & Infrastructure (Scaffolded Only)                             │
│  `backend/.env.example` (target :5000) + `docker-compose.yml` (PG 16)   │
└─────────────────────────────────────────────────────────────────────────┘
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

**Overall:** Client-Side Feature-Modular SPA (with unimplemented Backend/DB scaffold)

**Key Characteristics:**
- **Context + Custom Hook State Layer:** Global state is split into focused React Context providers (`ThemeProvider`, `ToastProvider`, `StorefrontProvider`) consumed exclusively through validating hooks (`useTheme`, `useToast`, `useStorefront`) that throw if called outside their provider.
- **Token-Driven Semantic Styling:** Design tokens are declared as CSS custom properties (`--tc-*`) in `frontend/src/styles/tokens.css` and mapped into Tailwind CSS v4 utilities via `@theme inline` in `frontend/src/index.css`.
- **Feature-Based Page Composition:** Route views are grouped by domain under `frontend/src/features/` (`home`, `catalog`, `info`, `design-system`) and compose shared UI primitives from `frontend/src/components/ui/` and commerce components from `frontend/src/components/commerce/`.
- **Integer Paise Currency Representation:** All monetary values in catalog data and cart calculations are stored as integer paise (`pricePaise`, `compareAtPaise`) and formatted at render time via `formatINR` (`frontend/src/utils/currency.js`).
- **API Proxy Readiness:** `frontend/vite.config.js` proxies `/api` requests to `http://localhost:5000`, while `backend/` currently holds only `backend/.env.example` and no backend runtime code exists yet.

## Layers

**Entry & Provider Composition Layer:**
- Purpose: Initialize document theme before first paint, mount React 19 `StrictMode`, configure `MotionConfig` (`reducedMotion="user"`), and establish provider hierarchy.
- Location: `frontend/index.html`, `frontend/src/main.jsx`, `frontend/src/App.jsx`
- Contains: Pre-render inline theme script, root provider nesting, and `BrowserRouter` `<Routes>` definitions.
- Depends on: `react-router`, `motion/react`, `ThemeProvider`, `ToastProvider`, `StorefrontProvider`.
- Used by: Browser runtime.

**Layout & Navigation Shell Layer:**
- Purpose: Provide persistent chrome (header, mega-menu, mobile drawer, footer) and global overlays (search modal, cart drawer, wishlist drawer) around route pages.
- Location: `frontend/src/components/layout/` (`SiteLayout.jsx`, `Navbar.jsx`, `Footer.jsx`, `SearchOverlay.jsx`, `CartPlaceholderDrawer.jsx`, `WishlistDrawer.jsx`)
- Contains: Scroll-reactive transparent/glass header, navigation links, overlay orchestration.
- Depends on: `StorefrontContext`, `ThemeContext`, `ToastProvider`, `PageTransition`, `data/catalog.js`, `components/ui/`.
- Used by: `frontend/src/App.jsx` layout route (`<Route element={<SiteLayout />}>`).

**Feature & Page Layer:**
- Purpose: Render domain pages and multi-section landing experiences.
- Location: `frontend/src/features/` (`home/`, `catalog/`, `info/`, `design-system/`)
- Contains: `HomePage.jsx` (6 composed sections), `CollectionPreviewPage.jsx`, `AboutPage.jsx`, `ContactPage.jsx`, `NotFoundPage.jsx`, `ComponentShowcase.jsx`.
- Depends on: `components/commerce/ProductCard.jsx`, `components/ui/`, `data/catalog.js`, `hooks/`, `utils/`.
- Used by: `frontend/src/App.jsx` route definitions.

**UI Primitives & Commerce Component Layer:**
- Purpose: Provide reusable, accessible interface building blocks and product display cards.
- Location: `frontend/src/components/ui/` and `frontend/src/components/commerce/ProductCard.jsx`
- Contains: `Button`, `Badge`, `Input`, `Modal`, `Drawer`, `Skeleton`, `ProductCardSkeleton`, `RevealSection`, `ToastProvider`, `ProductCard`.
- Depends on: `hooks/useOverlayBehavior.js`, `motion/transitions.js`, `motion/variants.js`, `utils/cn.js`, `utils/currency.js`, `lucide-react`.
- Used by: Feature pages and layout overlays.

**State, Hooks & Motion Layer:**
- Purpose: Centralize client state, DOM overlay accessibility behavior, and animation presets.
- Location: `frontend/src/context/`, `frontend/src/hooks/`, `frontend/src/motion/`
- Contains: Context definitions separated from provider components (`storefront-context.js`, `theme-context.js`, `toastContext.js`), consumer hooks, `useOverlayBehavior.js`, `PageTransition.jsx`, `transitions.js`, `variants.js`.
- Depends on: React hooks, `react-router`, `motion/react`, `window.localStorage`, `window.matchMedia`.
- Used by: All interactive components and pages.

**Static Data & Assets Layer:**
- Purpose: Supply curated catalog data, category metadata, and bundled editorial SVG artwork while backend APIs are unbuilt.
- Location: `frontend/src/data/catalog.js`, `frontend/src/assets/editorial/`
- Contains: `EDITORIAL_MEDIA`, `CATEGORIES`, `MEGA_MENU_GROUPS`, `FEATURED_PRODUCTS`, and SVG illustrations.
- Depends on: Vite static asset imports.
- Used by: `Navbar.jsx`, `Footer.jsx`, `SearchOverlay.jsx`, `WishlistDrawer.jsx`, `CollectionPreviewPage.jsx`, and `features/home/` sections.

## Data Flow

### Primary Request Path (Cart & Wishlist Interaction)

1. User triggers `Add to Bag` or wishlist heart toggle inside `ProductCard` (`frontend/src/components/commerce/ProductCard.jsx:22-28`, `:70`) or `SearchOverlay` (`frontend/src/components/layout/SearchOverlay.jsx:113-117`).
2. `useStorefront()` invokes `addToCart(product)` or `toggleWishlist(product)` in `StorefrontProvider` (`frontend/src/context/StorefrontContext.jsx:13-65`).
3. `StorefrontProvider` updates React state (`cartItems` or `wishlistIds`), recomputes memoized `cartCount` and `cartSubtotalPaise` (`StorefrontContext.jsx:67-75`), and calls `toast(...)` from `ToastProvider` (`frontend/src/components/ui/ToastProvider.jsx:45-62`).
4. Consuming UI re-renders: `Navbar` updates badge counts (`Navbar.jsx:146-165`), `CartPlaceholderDrawer` opens and computes free-shipping progress against `500000` paise (`CartPlaceholderDrawer.jsx:10-27`), and `WishlistDrawer` filters `FEATURED_PRODUCTS` by `wishlistIds` (`WishlistDrawer.jsx:13-15`).

### Route Navigation & Page Transition Flow

1. User navigates via `<Link>` / `<NavLink>` or `useNavigate()`.
2. `BrowserRouter` (`frontend/src/App.jsx:12-24`) matches either `/design-system` directly or a child route inside `SiteLayout`.
3. `SiteLayout` renders `<PageTransition />` (`frontend/src/motion/PageTransition.jsx:10-35`), which wraps `useOutlet()` in `<AnimatePresence mode="wait">` keyed by `location.pathname`.
4. On exit completion (`onExitComplete`), if `navigationType !== 'POP'`, the window scrolls to `{ top: 0, behavior: 'auto' }`; on `CollectionPreviewPage`, `useParams()` reads `categorySlug` to filter `FEATURED_PRODUCTS` (`frontend/src/features/catalog/CollectionPreviewPage.jsx:7-12`).

### Theme Resolution Flow

1. Before React boots, an inline script in `frontend/index.html:18-28` reads `localStorage.getItem('thrive-cart-theme')` and `window.matchMedia('(prefers-color-scheme: dark)')` to set `.dark` and `data-theme` on `<html>`, preventing FOUC.
2. `ThemeProvider` (`frontend/src/context/ThemeContext.jsx:20-59`) hydrates `theme` (`'light' | 'dark' | 'system'`) and `systemTheme`, computing `resolvedTheme`.
3. `setTheme` / `toggleTheme` updates state, persists to `localStorage` under `'thrive-cart-theme'`, and synchronizes `document.documentElement.classList` and `dataset.theme`, which switches CSS variables in `frontend/src/styles/tokens.css:59-101`.

**State Management:**
- All commerce state (`cartItems`, `wishlistIds`, `isCartOpen`, `isSearchOpen`) is volatile in-memory React state inside `StorefrontProvider` (`frontend/src/context/StorefrontContext.jsx`); `isWishlistOpen` is local component state inside `SiteLayout` (`frontend/src/components/layout/SiteLayout.jsx:10`).
- Only theme preference is persisted (`localStorage` key `'thrive-cart-theme'`).
- Forms in `NewsletterSection` (`frontend/src/features/home/NewsletterSection.jsx:14-31`) and `ContactPage` (`frontend/src/features/info/ContactPage.jsx:50-68`) manage local component state and simulate submission client-side with `window.setTimeout` and toast feedback.

## Key Abstractions

**Storefront Context & Hook:**
- Purpose: Single client-side state facade for shopping bag items, wishlist IDs, and overlay visibility.
- Examples: `frontend/src/context/StorefrontContext.jsx`, `frontend/src/context/storefront-context.js`, `frontend/src/hooks/useStorefront.js`
- Pattern: Context creation isolated in a `.js` file from the `.jsx` provider for Vite React Refresh compatibility, paired with a guard hook throwing on null context.

**Accessible Overlay Primitive (`Modal` & `Drawer` + `useOverlayBehavior`):**
- Purpose: Standardizes Escape-key dismissal, `document.body` scroll locking, initial focus placement, focus restoration on close, and `document.body` React portals.
- Examples: `frontend/src/components/ui/Modal.jsx`, `frontend/src/components/ui/Drawer.jsx`, `frontend/src/hooks/useOverlayBehavior.js`
- Pattern: Portal (`createPortal(..., document.body)`) + `AnimatePresence` + shared lifecycle hook (`useOverlayBehavior`).

**Semantic Token Bridge (`tokens.css` -> `index.css`):**
- Purpose: Decouple component Tailwind utility classes (`bg-surface`, `text-ink`, `text-brand`) from light/dark palette definitions.
- Examples: `frontend/src/styles/tokens.css`, `frontend/src/index.css`
- Pattern: Raw `--tc-*` custom properties in `:root` / `.dark` mapped into Tailwind v4 `@theme inline` color, font, and shadow tokens.

## Entry Points

**Browser HTML Entry:**
- Location: `frontend/index.html`
- Triggers: Initial page load (Vite dev server on port `5173` or static `dist/` build).
- Responsibilities: Loads Google Fonts, executes synchronous theme initialization script, mounts `/src/main.jsx`.

**React Application Entry:**
- Location: `frontend/src/main.jsx`
- Triggers: Imported as ES module from `frontend/index.html`.
- Responsibilities: Creates React root on `#root`, configures `MotionConfig`, mounts `ThemeProvider`, `ToastProvider`, `StorefrontProvider`, and `App`.

**Router Entry:**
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

**What happens:** `PromotionalBanner.jsx` uses raw hex classes (`bg-[#151518]`, `text-[#FAF8F4]`, `bg-[#C5A059]`, `border-[#2A2930]`) (`frontend/src/features/home/PromotionalBanner.jsx:25-63`), and `CategoryShowcase.jsx` uses `text-[#18181B]` (`frontend/src/features/home/CategoryShowcase.jsx:48`).
**Why it's wrong:** Bypasses `--tc-*` semantic tokens in `frontend/src/styles/tokens.css`, creating theme inconsistency and duplicated color maintenance.
**Do this instead:** Use Tailwind theme utilities mapped in `frontend/src/index.css` (e.g., `bg-surface`, `text-ink`, `bg-brand`, `border-border`) as done in `ProductCard.jsx` and `components/ui/`.

### Direct Static Catalog Coupling in Overlays and Duplicated Sample Data

**What happens:** `WishlistDrawer.jsx` (`frontend/src/components/layout/WishlistDrawer.jsx:3,13`) and `SearchOverlay.jsx` (`frontend/src/components/layout/SearchOverlay.jsx:4,17-24`) import `FEATURED_PRODUCTS` directly from `data/catalog.js`, while `ComponentShowcase.jsx` (`frontend/src/features/design-system/ComponentShowcase.jsx:44-85`) defines a separate hardcoded `SAMPLE_PRODUCTS` array and custom card markup instead of reusing `ProductCard`.
**Why it's wrong:** Hard-wires overlay search and wishlist resolution to a static 8-item array (breaking when products come from `/api` or expand beyond featured items) and duplicates product card markup.
**Do this instead:** Store full item snapshots or resolve catalog items through a shared catalog hook/service, and reuse `ProductCard` (`frontend/src/components/commerce/ProductCard.jsx`) for product card previews.

### Unused Template & Superseded Modules Left in Active Source Tree

**What happens:** `frontend/src/App.css` (184 lines of Vite starter CSS), `frontend/src/components/layout/ScrollToTop.jsx`, and `frontend/src/hooks/useScrollReveal.js` exist in `src/` without being imported anywhere (`PageTransition.jsx` handles scroll-to-top and `RevealSection.jsx` uses Motion's `whileInView`).
**Why it's wrong:** Creates ambiguity for contributors about which scroll-reveal or scroll-restoration mechanism is authoritative.
**Do this instead:** Use `RevealSection` (`frontend/src/components/ui/RevealSection.jsx`) for scroll reveals and `PageTransition` (`frontend/src/motion/PageTransition.jsx`) for route scroll reset, and remove or consolidate unused files.

## Error Handling

**Strategy:** Local UI validation + guard exceptions on misused React hooks + silent storage fallbacks.

**Patterns:**
- **Context hook guards:** `useStorefront`, `useTheme`, and `useToast` (`frontend/src/hooks/`) throw explicit `Error` instances if invoked outside their respective providers.
- **Form validation:** `NewsletterSection.jsx` (`:18-21`) and `ContactPage.jsx` (`:38-56`) perform synchronous field validation, store field error strings in local state, and render `role="alert"` messages (with `aria-invalid` / `aria-describedby` in `Input.jsx`).
- **Storage resilience:** `ThemeContext.jsx` (`:44-48`) and `frontend/index.html` (`:26`) wrap `localStorage` access in `try/catch` blocks so restricted browsing contexts do not crash the app.
- **404 fallback:** Unmatched client routes render `NotFoundPage` (`frontend/src/features/info/NotFoundPage.jsx`) via `<Route path="*" element={<NotFoundPage />} />` in `frontend/src/App.jsx:21`.
- **No React ErrorBoundary:** No top-level React ErrorBoundary or global API error interceptor is implemented yet.

## Cross-Cutting Concerns

**Logging:** None implemented; `console` logging is not used across `frontend/src/`.
**Validation:** Client-side regex and length checks in `ContactPage.jsx` and `NewsletterSection.jsx` only; no schema validation library is installed.
**Authentication:** Not implemented (`backend/` has only `backend/.env.example`; no auth context, routes, or token handling exists in `frontend/src/`).

---

*Architecture analysis: 2026-12-03*
