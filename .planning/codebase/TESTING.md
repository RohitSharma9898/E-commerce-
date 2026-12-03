# Testing Patterns

**Analysis Date:** 2026-12-03

## Test Framework

**Runner:**
- Not configured — no test runner (`vitest`, `jest`, `node:test`, `playwright`, or `cypress`) is installed in `frontend/package.json`, and no root `package.json` or `backend/package.json` exists.
- Config: None (`jest.config.*` and `vitest.config.*` not detected).

**Assertion Library:**
- Not configured (no `@testing-library/react`, `chai`, or `expect` packages installed).

**Run Commands:**
```bash
# Currently available verification scripts in frontend/package.json:
npm run lint           # Run ESLint across frontend/ (passes with exit code 0)
npm run build          # Run Vite production bundle check in frontend/
```

## Test File Organization

**Location:**
- No test files (`*.test.*`, `*.spec.*`) or `__tests__/` directories exist anywhere in `frontend/`, `backend/`, or the repository root.
- Manual visual/interaction verification of UI primitives currently uses the `/design-system` route rendered by `frontend/src/features/design-system/ComponentShowcase.jsx` (registered in `frontend/src/App.jsx`).

**Naming:**
- Not established (no existing test files).

**Structure:**
```text
frontend/
├── eslint.config.js
├── package.json       # Scripts: dev, build, lint, preview (no test script)
├── vite.config.js
└── src/               # Source modules only; 0 test files present
```

## Test Structure

**Suite Organization:**
```javascript
// Not applicable — no test suites exist in the codebase yet.
// Priority targets for future unit/component suites:
// - Utilities: frontend/src/utils/currency.js, frontend/src/utils/cn.js
// - Contexts & Hooks: frontend/src/context/StorefrontContext.jsx,
//   frontend/src/context/ThemeContext.jsx, frontend/src/hooks/useOverlayBehavior.js
// - Forms & Commerce UI: frontend/src/features/info/ContactPage.jsx,
//   frontend/src/features/home/NewsletterSection.jsx, frontend/src/components/commerce/ProductCard.jsx
```

**Patterns:**
- Setup pattern: Not detected.
- Teardown pattern: Not detected (note that `frontend/src/components/ui/ToastProvider.jsx` and `frontend/src/components/commerce/ProductCard.jsx` use `window.setTimeout`, which will require fake timers or timer cleanup in future tests).
- Assertion pattern: Not detected.

## Mocking

**Framework:** Not configured.

**Patterns:**
```javascript
// Not applicable — no test mocks exist in the codebase yet.
```

**What to Mock (for future tests based on observed dependencies):**
- Browser APIs not always implemented in headless DOM environments (`jsdom`/`happy-dom`):
  - `window.matchMedia` (called in `frontend/src/context/ThemeContext.jsx` and `frontend/src/hooks/useScrollReveal.js`)
  - `IntersectionObserver` (used in `frontend/src/hooks/useScrollReveal.js`)
  - `window.scrollTo` (called in `frontend/src/components/layout/ScrollToTop.jsx` and `frontend/src/motion/PageTransition.jsx`)
  - `window.requestAnimationFrame` / `window.cancelAnimationFrame` (used in `frontend/src/hooks/useOverlayBehavior.js`)
  - `localStorage` error branches (handled via `try/catch` in `frontend/src/context/ThemeContext.jsx`)
- Timers (`vi.useFakeTimers` / `jest.useFakeTimers`) for toast auto-dismissal in `frontend/src/components/ui/ToastProvider.jsx`, `justAdded` state reset in `frontend/src/components/commerce/ProductCard.jsx`, and simulated submission delay in `frontend/src/features/info/ContactPage.jsx`.

**What NOT to Mock:**
- Pure formatting and class-merging helpers (`formatINR` in `frontend/src/utils/currency.js`, `cn` in `frontend/src/utils/cn.js`).
- Static catalog data (`CATEGORIES`, `FEATURED_PRODUCTS` in `frontend/src/data/catalog.js`) and design-system motion constants (`frontend/src/motion/transitions.js`, `frontend/src/motion/variants.js`).
- Context provider/hook pairings when testing component integration (`StorefrontProvider` + `useStorefront`, `ToastProvider` + `useToast`, `ThemeProvider` + `useTheme`).

## Fixtures and Factories

**Test Data:**
```javascript
// No test fixtures directory exists. Static mock storefront data currently lives in:
// frontend/src/data/catalog.js (CATEGORIES, MEGA_MENU_GROUPS, FEATURED_PRODUCTS)
// Example product shape from frontend/src/data/catalog.js:
{
  id: 'tc-aud-01',
  sku: 'TC-AUD-904',
  slug: 'aurum-anc-studio-headphones',
  name: 'Aurum Studio ANC Headphones',
  subtitle: 'Anodized Charcoal & Brushed Champagne Brass',
  category: 'Electronics',
  categorySlug: 'electronics',
  pricePaise: 2499000,
  compareAtPaise: 2899000,
  badge: 'Signature Edition',
  badgeVariant: 'brand',
  image: electronicsHeadphones,
  hoverImage: electronicsSpeaker,
  isFeatured: true,
}
```

**Location:**
- No dedicated test fixture files; storefront seed data is in `frontend/src/data/catalog.js` and showcase sample data is inline in `frontend/src/features/design-system/ComponentShowcase.jsx`.

## Coverage

**Requirements:** None enforced (no coverage tool or threshold configured).

**View Coverage:**
```bash
# Not configured — no coverage command exists in frontend/package.json.
```

## Test Types

**Unit Tests:**
- Not present. Natural unit-test candidates are `frontend/src/utils/currency.js` (`formatINR` paise-to-INR conversion and `showDecimals`), `frontend/src/utils/cn.js`, and context guard errors in `frontend/src/hooks/useStorefront.js`, `frontend/src/hooks/useTheme.js`, `frontend/src/hooks/useToast.js`.

**Integration Tests:**
- Not present. `frontend/src/context/StorefrontContext.jsx` relies on `useToast` (`ToastProvider`), and `Modal`/`Drawer` (`frontend/src/components/ui/Modal.jsx`, `frontend/src/components/ui/Drawer.jsx`) render via `createPortal(..., document.body)` with `useOverlayBehavior` (`frontend/src/hooks/useOverlayBehavior.js`), making provider-wrapped component rendering appropriate once a test runner is added.

**E2E Tests:**
- Not used (no Playwright, Cypress, or browser automation configured).

## Common Patterns

**Async Testing:**
```javascript
// Not applicable — no async test patterns exist yet.
// Note: Current frontend has no live API calls; async behavior is timer-based
// (ToastProvider auto-dismiss, ProductCard quick-add feedback, ContactPage simulated submit).
```

**Error Testing:**
```javascript
// Not applicable — no error test patterns exist yet.
// Note: Hook provider guards throw synchronous Errors when rendered outside their Provider:
// - frontend/src/hooks/useStorefront.js ("useStorefront must be used within a StorefrontProvider")
// - frontend/src/hooks/useTheme.js ("useTheme must be used within a ThemeProvider")
// - frontend/src/hooks/useToast.js ("useToast must be used within a ToastProvider")
```

---

*Testing analysis: 2026-12-03*
