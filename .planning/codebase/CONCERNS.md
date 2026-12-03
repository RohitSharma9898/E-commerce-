# Codebase Concerns

**Analysis Date:** 2026-12-03

## Tech Debt

**Missing Backend Implementation:**
- Issue: Only `backend/.env.example`, root `.env.example`, and `docker-compose.yml` exist for backend infrastructure; `backend/` contains no `package.json`, server entry point, ORM schema, API routes, auth middleware, or Razorpay handlers, while `frontend/vite.config.js` proxies `/api` requests to `http://localhost:5000`.
- Files: `backend/.env.example`, `docker-compose.yml`, `frontend/vite.config.js`
- Impact: Any API integration fails against a non-existent backend, leaving authentication, persistence, inventory, and checkout unimplemented.
- Fix approach: Initialize `backend/` (Node/Express or configured runtime), database schema/migrations, health/catalog/cart/auth/payment endpoints, and an integration smoke script against PostgreSQL.

**Hardcoded Static Catalog & Simulated Client Workflows:**
- Issue: Storefront products and categories are hardcoded in `frontend/src/data/catalog.js` (4 categories claiming 18, 24, 15, and 21 `itemCount` values, but only 8 `FEATURED_PRODUCTS` total). Checkout, newsletter signup, and concierge contact submission are simulated with local state, `window.setTimeout`, and toast notifications. Additionally, `frontend/src/features/design-system/ComponentShowcase.jsx` duplicates a separate `SAMPLE_PRODUCTS` array with mismatched SKUs and prices.
- Files: `frontend/src/data/catalog.js`, `frontend/src/components/layout/CartPlaceholderDrawer.jsx`, `frontend/src/features/home/NewsletterSection.jsx`, `frontend/src/features/info/ContactPage.jsx`, `frontend/src/features/design-system/ComponentShowcase.jsx`
- Impact: Catalog counts mislead users (e.g., category card shows 24 objects while `/collections/fashion` renders 2), forms discard submissions, and sample catalog data drifts between showcase and storefront.
- Fix approach: Replace `FEATURED_PRODUCTS` and `SAMPLE_PRODUCTS` with a shared API data layer (or unified fixtures during UI development) and wire forms and checkout to real `/api` endpoints.

**Orphaned Template Files & Unused Code/Dependencies:**
- Issue: Unused Vite starter files and unreferenced storefront modules remain in the repository:
  - `frontend/src/App.css`, `frontend/src/assets/hero.png`, `frontend/src/assets/react.svg`, `frontend/src/assets/vite.svg`, `frontend/public/icons.svg` are unused.
  - `frontend/src/components/layout/ScrollToTop.jsx` and `frontend/src/hooks/useScrollReveal.js` are exported but never imported (`PageTransition.jsx` handles scroll reset and `RevealSection.jsx` uses `motion/react` `whileInView`).
  - `frontend/src/motion/variants.js` exports `staggerContainerVariants`, `staggerItemVariants`, and `megaMenuVariants` with zero consumers, while `frontend/src/features/home/HeroSection.jsx` carries unused `data-motion="hero*"` attributes and `gsap` (`^3.15.1`) is installed in `frontend/package.json` without any imports.
  - Root `package-lock.json` exists with `"name": "E-commerce-"` and empty `"packages": {}` despite no root `package.json`.
- Files: `frontend/package.json`, `frontend/src/App.css`, `frontend/src/components/layout/ScrollToTop.jsx`, `frontend/src/hooks/useScrollReveal.js`, `frontend/src/motion/variants.js`, `frontend/src/features/home/HeroSection.jsx`, `package-lock.json`
- Impact: Dead code creates confusion about which reveal/scroll/motion mechanism is canonical, bloats dependency surface, and misleads future contributors.
- Fix approach: Remove orphaned template assets, root `package-lock.json`, unused hooks/components, and either wire `gsap`/`data-motion` or remove `gsap` from `frontend/package.json`.

**Non-Persistent Cart/Wishlist State & Hardcoded Banner Palette:**
- Issue: `frontend/src/context/StorefrontContext.jsx` keeps `cartItems` and `wishlistIds` in volatile `useState` only (lost on page refresh). `frontend/src/features/home/PromotionalBanner.jsx` hardcodes dark hex values (`#151518`, `#FAF8F4`, `#C5A059`, `#2A2930`) instead of CSS variables from `frontend/src/styles/tokens.css`.
- Files: `frontend/src/context/StorefrontContext.jsx`, `frontend/src/features/home/PromotionalBanner.jsx`, `frontend/src/styles/tokens.css`
- Impact: Users lose shopping bag and wishlist selections on reload; `PromotionalBanner.jsx` cannot participate in design-token updates.
- Fix approach: Persist guest cart/wishlist in `localStorage` (with safe `try/catch`) until backend sync is ready, and migrate `PromotionalBanner.jsx` colors to semantic tokens or scoped section tokens.

**Design System Showcase Exposed in Production Bundle & Navigation:**
- Issue: `frontend/src/features/design-system/ComponentShowcase.jsx` (762 lines) is statically routed at `/design-system` in `frontend/src/App.jsx` and linked directly in `frontend/src/components/layout/Navbar.jsx` (mobile drawer) and `frontend/src/components/layout/Footer.jsx`.
- Files: `frontend/src/App.jsx`, `frontend/src/components/layout/Navbar.jsx`, `frontend/src/components/layout/Footer.jsx`, `frontend/src/features/design-system/ComponentShowcase.jsx`
- Impact: Exposes internal Phase 3 UI placeholder text ("Phase 3 UI Primitives & Token Showcase", "Checkout begins in Phase 6 & 11") to end users and inflates the main production bundle.
- Fix approach: Gate `/design-system` behind `import.meta.env.DEV` or lazy-load it outside customer-facing navigation.

## Known Bugs

**Unknown Collection Slug Renders Empty Grid Under "All Curated Collections" Heading:**
- Symptoms: Navigating to an invalid collection slug (e.g., `/collections/invalid-slug`) renders the `"All Curated Collections"` title and description while displaying `"0 Objects"` and a blank product grid with no empty-state message or 404 handling.
- Files: `frontend/src/features/catalog/CollectionPreviewPage.jsx`
- Trigger: Visit `/collections/nonexistent` directly or via a broken link.
- Workaround: User must manually click `"All"` or a valid category pill to see products.

**Uncaught `localStorage.getItem` in Restricted Browsing Contexts:**
- Symptoms: Application initialization crashes in `ThemeProvider` when `localStorage` access throws `SecurityError` (e.g., third-party iframe or strict cookie/storage blocking).
- Files: `frontend/src/context/ThemeContext.jsx`, `frontend/index.html`
- Trigger: Load the app with browser storage disabled; `setTheme` wraps `localStorage.setItem` in `try/catch` (`frontend/src/context/ThemeContext.jsx` lines 44-48), and `frontend/index.html` wraps `localStorage.getItem` in `try/catch`, but `getInitialTheme` (`frontend/src/context/ThemeContext.jsx` line 13) calls `localStorage.getItem(STORAGE_KEY)` without `try/catch`.
- Workaround: None; falls back only if an error boundary exists (currently absent).

**Stale Closure & Missing Input Guards in `StorefrontContext`:**
- Symptoms: Rapidly toggling wishlist twice within one render reads stale `wishlistIds` (`const exists = wishlistIds.includes(product.id)` outside `setWishlistIds`), which can display an inverted toast title (`"Saved"` vs `"Removed"`). `addToCart` and `updateCartQuantity` do not sanitize non-integer, `NaN`, or negative quantities passed to `addToCart(product, quantity)`.
- Files: `frontend/src/context/StorefrontContext.jsx`
- Trigger: Rapid double-click on wishlist button or passing non-positive/fractional quantities to `addToCart`.
- Workaround: Wait for re-render between clicks.

**Desktop Mega-Menu Lacks Keyboard Escape/Focus-Out Dismissal:**
- Symptoms: Opening the `"Collections"` mega-menu via click leaves it open when a keyboard user tabs away or presses `Escape`; it only closes on `<header>` `onMouseLeave` or clicking a link inside the menu.
- Files: `frontend/src/components/layout/Navbar.jsx`
- Trigger: Activate `"Collections"` button with keyboard `Enter`/`Space`, then press `Escape` or `Tab` past the menu.
- Workaround: Press `Enter` on the `"Collections"` toggle button again or move the mouse out of `<header>`.

**Untracked Submission Timer in `ContactPage`:**
- Symptoms: Navigating away within 700ms of submitting the concierge form fires `setIsSubmitting`, `setSubmitted`, and `toast()` on an unmounted component timer; also lacks a guard against duplicate programmatic submit while `isSubmitting` is true.
- Files: `frontend/src/features/info/ContactPage.jsx`
- Trigger: Submit valid contact form and immediately click a header navigation link before 700ms elapses.
- Workaround: None.

## Security Considerations

**Client-Side Price & Subtotal Trust Surface:**
- Risk: `frontend/src/context/StorefrontContext.jsx` stores full product objects including `pricePaise` inside `cartItems`, and `frontend/src/components/layout/CartPlaceholderDrawer.jsx` computes `cartSubtotalPaise` on the client. Without a backend order service, any future checkout integration that accepts client-supplied prices or totals is vulnerable to price tampering.
- Files: `frontend/src/context/StorefrontContext.jsx`, `frontend/src/components/layout/CartPlaceholderDrawer.jsx`
- Current mitigation: None (checkout is currently a placeholder toast).
- Recommendations: When implementing `backend/`, accept only `{ productId, variantId, quantity }` from the client, look up authoritative `pricePaise` in PostgreSQL, compute totals server-side, and verify Razorpay `razorpay_signature` and webhook HMAC signatures using `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`.

**Missing Authentication, Authorization, Rate Limiting & Security Headers:**
- Risk: No server exists to enforce JWT validation (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` in `backend/.env.example`), password hashing, CORS (`CLIENT_URL`), rate limiting, or HTTP security headers. `frontend/index.html` also injects an inline `<script>` and loads external Google Fonts without a Content Security Policy (CSP).
- Files: `backend/.env.example`, `frontend/index.html`, `frontend/vite.config.js`
- Current mitigation: `frontend/.env.example` properly limits client-exposed env vars to `VITE_*` (`VITE_APP_NAME`, `VITE_API_URL`, `VITE_RAZORPAY_KEY_ID`).
- Recommendations: Implement `helmet`, strict CORS, rate limiting, HttpOnly refresh cookies, and CSP headers when building `backend/`, and avoid ever prefixing secret keys with `VITE_`.

**Incomplete Overlay Accessibility / Focus Containment:**
- Risk: `frontend/src/hooks/useOverlayBehavior.js` focuses the dialog container and handles `Escape`, but does not trap `Tab`/`Shift+Tab` inside `Modal.jsx` or `Drawer.jsx`, allowing keyboard users and screen readers to tab into background controls behind `aria-modal="true"` dialogs.
- Files: `frontend/src/hooks/useOverlayBehavior.js`, `frontend/src/components/ui/Modal.jsx`, `frontend/src/components/ui/Drawer.jsx`
- Current mitigation: `role="dialog"`, `aria-modal="true"`, `Escape` handler, and initial container focus are implemented.
- Recommendations: Add focusable-element cycling (`Tab` / `Shift+Tab` trap) and `inert` background handling in `useOverlayBehavior.js`.

## Performance Bottlenecks

**Oversized Initial JS Bundle (> 500 kB Warning):**
- Problem: `npm run build` in `frontend/` produces a single `527.80 kB` (`160.76 kB` gzipped) bundle (`dist/assets/index-tOgYytr8.js`), triggering Vite's chunk-size warning before any backend client, auth, or checkout SDKs are added.
- Files: `frontend/src/App.jsx`, `frontend/src/features/design-system/ComponentShowcase.jsx`, `frontend/vite.config.js`
- Cause: All routes—including the 762-line `ComponentShowcase.jsx` and secondary pages (`AboutPage`, `ContactPage`, `CollectionPreviewPage`)—are statically imported in `frontend/src/App.jsx`, and `gsap` (`^3.15.1`) is bundled in `package.json` dependencies.
- Improvement path: Split routes with `React.lazy()` + `<Suspense>`, remove unused `gsap`, and configure manual chunking (`build.rolldownOptions.output.codeSplitting`) for `motion` and `react-router`.

**External Font Render Latency & Unmemoized Context Providers:**
- Problem: `frontend/index.html` fetches 4 font families (`Cormorant Garamond`, `Inter`, `JetBrains Mono`, `Plus Jakarta Sans`) from Google Fonts on every initial load, and `frontend/src/context/ThemeContext.jsx` creates a new context value object `{ theme, resolvedTheme, setTheme, toggleTheme }` on every provider render without `useMemo`.
- Files: `frontend/index.html`, `frontend/src/context/ThemeContext.jsx`
- Cause: External stylesheet `<link>` in `<head>` and inline value literal in `ThemeContext.Provider`.
- Improvement path: Memoize `ThemeContext` value with `useMemo` and consider self-hosting or trimming font weights.

**Sequential Route Transition Blocking:**
- Problem: `frontend/src/motion/PageTransition.jsx` uses `<AnimatePresence mode="wait">`, forcing every navigation to wait 180ms for the outgoing page exit animation before mounting the next route.
- Files: `frontend/src/motion/PageTransition.jsx`, `frontend/src/motion/variants.js`
- Cause: `mode="wait"` serializes exit and enter transitions.
- Improvement path: Shorten or switch to `mode="popLayout"` / instant crossfade if navigation latency feels sluggish as pages add data-fetching hooks.

## Fragile Areas

**Body Scroll-Lock Race Condition Across Sequential Overlays:**
- Files: `frontend/src/hooks/useOverlayBehavior.js`, `frontend/src/components/layout/SearchOverlay.jsx`, `frontend/src/components/layout/WishlistDrawer.jsx`
- Why fragile: `useOverlayBehavior` mutates `document.body.style.overflow = 'hidden'` and restores `previousOverflow` per overlay instance. Both `SearchOverlay.jsx` (lines 114-116) and `WishlistDrawer.jsx` (lines 78-80) close themselves and immediately open the cart drawer (`setIsCartOpen(true)`) in the same handler, causing overlapping mount/cleanup effects that can leave `document.body.style.overflow` in an incorrect state.
- Safe modification: Replace per-hook `overflow` assignment with a reference-counted overlay lock manager or CSS `overflow-hidden` class counter before adding more modals/drawers (e.g., quick view, checkout, auth modals).
- Test coverage: None.

**Outlet Cloning & Scroll Ownership in `PageTransition.jsx`:**
- Files: `frontend/src/motion/PageTransition.jsx`, `frontend/src/components/layout/ScrollToTop.jsx`, `frontend/src/index.css`
- Why fragile: `PageTransition.jsx` relies on `useOutlet()` + `cloneElement(outlet, { key: location.pathname })` and resets scroll inside `onExitComplete`, while `frontend/src/index.css` sets `scroll-behavior: smooth` on `html` and an unused `ScrollToTop.jsx` also exists. Adding nested child routes or async loaders in React Router v8 can break `cloneElement` assumptions or scroll restoration.
- Safe modification: Verify nested route transitions carefully and ensure `ScrollToTop.jsx` is either deleted or unified with `PageTransition.jsx`.
- Test coverage: None.

**Global `prefers-reduced-motion` Wildcard CSS Override:**
- Files: `frontend/src/index.css`
- Why fragile: Lines 118-124 force `animation-duration: 0.01ms !important` and `transition-duration: 0.01ms !important` across `*`, `*::before`, `*::after` when `prefers-reduced-motion: reduce` is enabled, alongside `<MotionConfig reducedMotion="user">` in `frontend/src/main.jsx`.
- Safe modification: Keep CSS overrides scoped to `.tc-skeleton` and CSS transitions rather than `*` if adding third-party widgets (e.g., Razorpay modal or toast/tooltip libraries) that rely on CSS transitions.
- Test coverage: None.

**`cn()` Helper Without Tailwind Class Conflict Resolution:**
- Files: `frontend/src/utils/cn.js`, `frontend/src/components/ui/Button.jsx`, `frontend/src/components/ui/Input.jsx`, `frontend/src/components/ui/Badge.jsx`
- Why fragile: `cn()` only performs `classes.filter(Boolean).join(' ')` rather than `tailwind-merge`. Passing utility overrides via `className` (e.g., `px-8` or `bg-surface`) relies on stylesheet order rather than deterministic replacement.
- Safe modification: Avoid overriding padding/color/radius classes via `className` on UI primitives unless variants are extended or `tailwind-merge` is added.
- Test coverage: None.

## Scaling Limits

**Client-Side In-Memory Catalog & Search:**
- Current capacity: 8 products in `frontend/src/data/catalog.js` with substring `.includes()` filtering in `frontend/src/components/layout/SearchOverlay.jsx`.
- Limit: Fails to scale past a few dozen SKUs; bundles all product metadata and media references into the initial JS payload and provides no pagination, sorting, or faceted filtering.
- Scaling path: Move catalog storage to PostgreSQL (`backend/`) with indexed search/filtering and paginated `/api/products` endpoints.

**Single-Container Local Database Setup Without Production Runtime:**
- Current capacity: `docker-compose.yml` provisions a single PostgreSQL 16 service (`thrivecart_db`) for local development; `backend/` application code is absent.
- Limit: No connection pooling, caching layer, image CDN/object storage (all current product media are local SVGs under `frontend/src/assets/editorial/`), or horizontal API scaling strategy exists.
- Scaling path: Add backend API service, Prisma/connection pool configuration, object storage/CDN for product imagery, and cache/session store as traffic requires.

## Dependencies at Risk

**Bleeding-Edge Major Package Versions in `frontend/package.json`:**
- Risk: `frontend/package.json` specifies very recent major releases: `react` (`^19.3.1`), `react-dom` (`^19.3.1`), `react-router` (`^8.5.3`), `vite` (`^8.4.0`), `eslint` (`^10.15.0`), `motion` (`^14.14.0`), `@tailwindcss/vite` (`^4.3.5`), and `lucide-react` (`^1.82.0`). Third-party testing libraries, UI plugins, or Razorpay/auth wrappers often have peer-dependency incompatibilities with React 19 / React Router 8 / Vite 8 / ESLint 10.
- Impact: Installing Jest/Vitest, Testing Library, or ecosystem plugins may hit peer-dependency conflicts or breaking API changes.
- Migration plan: Pin exact verified versions in CI, test peer compatibility before adding frontend libraries, and check Vite 8 (`rolldownOptions`) vs Rollup plugin compatibility.

**Unused `gsap` Dependency (`^3.15.1`):**
- Risk: Adds package weight and license/maintenance surface with zero current usage in `frontend/src/`.
- Impact: Unnecessary dependency install/audit footprint.
- Migration plan: Remove `gsap` from `frontend/package.json` if `motion` (`motion/react`) handles all required animations, or implement and isolate GSAP scroll choreography in a dedicated hook.

## Missing Critical Features

**Backend API, Database Schema & Authentication:**
- Problem: `backend/` only contains `backend/.env.example`. There is no Express/Node server, database schema, user accounts, JWT auth/refresh flow, or health check endpoint.
- Blocks: User registration/login, persistent carts/wishlists, order history, admin inventory management, and server-side checkout.

**Product Detail Page (PDP), Variants & Inventory Management:**
- Problem: `frontend/src/App.jsx` has no `/products/:slug` route, and `frontend/src/components/commerce/ProductCard.jsx` has no link/navigation to a product detail view. No variant selection (size/color/finish) or stock checks exist.
- Blocks: Customers inspecting full product specifications, multiple gallery images, reviews, or selecting product variants before adding to bag.

**Cart Persistence, Checkout Flow & Razorpay Payment Integration:**
- Problem: `CartPlaceholderDrawer.jsx` is explicitly a placeholder; checkout button only closes the drawer and shows an info toast. No shipping address form, order creation, or Razorpay checkout/webhook verification exists.
- Blocks: Completing any real or sandbox e-commerce purchase.

**Global Error Boundaries & API Loading/Error States:**
- Problem: Neither `frontend/src/main.jsx` nor `frontend/src/App.jsx` defines a React `ErrorBoundary`, and no API error/retry handling exists (`ProductCardSkeleton` in `frontend/src/components/ui/Skeleton.jsx` is only used inside `ComponentShowcase.jsx`).
- Blocks: Graceful recovery from runtime rendering errors or future network failures.

## Test Coverage Gaps

**Zero Automated Test Suite Across Frontend & Backend:**
- What's not tested: Everything — no test runner (`vitest`, `jest`, `playwright`, `cypress`) is configured in `frontend/package.json` (only `dev`, `build`, `lint`, `preview` scripts exist) and zero `*.test.*` or `*.spec.*` files exist in the repository.
- Files: `frontend/package.json`, `frontend/src/**`, `backend/**`
- Risk: Regressions in cart totals (`cartSubtotalPaise`, `formatINR`), theme persistence (`ThemeContext`), overlay focus/scroll locking (`useOverlayBehavior`), routing (`CollectionPreviewPage` unknown slugs, `NotFoundPage`), and form validation (`ContactPage`, `NewsletterSection`) go undetected.
- Priority: High

**Accessibility & End-to-End Flow Verification:**
- What's not tested: Keyboard navigation across `Navbar.jsx` mega-menu, `Drawer.jsx`, `Modal.jsx` (`SearchOverlay.jsx`, `CartPlaceholderDrawer.jsx`, `WishlistDrawer.jsx`), focus trapping, and reduced-motion behavior.
- Files: `frontend/src/hooks/useOverlayBehavior.js`, `frontend/src/components/layout/Navbar.jsx`, `frontend/src/components/ui/Drawer.jsx`, `frontend/src/components/ui/Modal.jsx`
- Risk: Broken keyboard navigation or scroll-lock leaks when transitioning between search/wishlist and cart drawers.
- Priority: Medium

---

*Concerns audit: 2026-12-03*
