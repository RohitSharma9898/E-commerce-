# Coding Conventions

**Analysis Date:** 2026-12-03

## Naming Patterns

**Files:**
- React components and context providers use `PascalCase.jsx`: `frontend/src/components/ui/Button.jsx`, `frontend/src/components/commerce/ProductCard.jsx`, `frontend/src/context/StorefrontContext.jsx`, `frontend/src/features/home/HomePage.jsx`, `frontend/src/motion/PageTransition.jsx`.
- Custom hooks use `camelCase.js` prefixed with `use`: `frontend/src/hooks/useStorefront.js`, `frontend/src/hooks/useTheme.js`, `frontend/src/hooks/useToast.js`, `frontend/src/hooks/useOverlayBehavior.js`, `frontend/src/hooks/useScrollReveal.js`.
- Context objects are separated from their `.jsx` providers in plain `.js` files to satisfy React Fast Refresh (`eslint-plugin-react-refresh`): `frontend/src/context/storefront-context.js`, `frontend/src/context/theme-context.js` (`kebab-case.js`), and `frontend/src/components/ui/toastContext.js` (`camelCase.js`). Match the folder convention (`kebab-case.js` in `frontend/src/context/`).
- Utilities, data catalogs, and motion configuration use `camelCase.js`: `frontend/src/utils/cn.js`, `frontend/src/utils/currency.js`, `frontend/src/data/catalog.js`, `frontend/src/motion/transitions.js`, `frontend/src/motion/variants.js`.
- Stylesheets and editorial SVG assets use `lowercase` / `kebab-case`: `frontend/src/styles/tokens.css`, `frontend/src/assets/editorial/hero-atelier.svg`, `frontend/src/assets/editorial/accessories-chrono.svg`.

**Functions:**
- Use `PascalCase` for React function components and providers (`Button`, `ProductCard`, `StorefrontProvider`, `CollectionPreviewPage`).
- Use `camelCase` for utility functions (`cn`, `formatINR`), custom hooks (`useStorefront`, `useOverlayBehavior`), internal helpers (`getSystemTheme`, `getInitialTheme`), and event handlers (`handleSubmit`, `handleChange`, `handleQuickAdd`, `closeSearch`).

**Variables:**
- Use `camelCase` for state, props, refs, and local values (`cartItems`, `wishlistIds`, `isCartOpen`, `resolvedTheme`, `panelRef`, `justAdded`).
- Prefix boolean flags and state with `is`, `has`, `show`, or past-tense verbs (`isOpen`, `isLoading`, `isScrolled`, `isWishlisted`, `justAdded`, `subscribed`, `showDecimals`).
- Use `UPPER_SNAKE_CASE` for module-level configuration maps, constants, catalog arrays, and motion presets (`VARIANT_CLASSES`, `SIZE_CLASSES`, `VARIANT_CONFIG`, `STORAGE_KEY`, `FREE_SHIPPING_THRESHOLD_PAISE`, `CATEGORIES`, `FEATURED_PRODUCTS`, `LUXURY_EASE`, `DRAWER_SPRING`).
- Suffix integer monetary variables/fields in paise with `Paise` (`pricePaise`, `compareAtPaise`, `cartSubtotalPaise`, `remainingPaise`).
- Prefix CSS design tokens in `frontend/src/styles/tokens.css` with `--tc-` (`--tc-bg`, `--tc-surface`, `--tc-brand`, `--tc-font-serif`) and expose them to Tailwind CSS v4 via `@theme inline` in `frontend/src/index.css`.

**Types:**
- Codebase is plain ES Module JavaScript (`"type": "module"` in `frontend/package.json`) with JSX; no TypeScript (`tsconfig.json`) or `PropTypes` runtime validation is used.
- `@types/react` and `@types/react-dom` are present in `frontend/package.json` `devDependencies` for IDE IntelliSense, and shared utilities document parameter/return shapes with JSDoc (`frontend/src/utils/cn.js`, `frontend/src/utils/currency.js`).

## Code Style

**Formatting:**
- No Prettier (`.prettierrc*`), Biome, or `.editorconfig` file is configured.
- Follow the formatting consistently applied across `frontend/src/`:
  - 2-space indentation
  - Single quotes for JS/JSX strings (`'...'`) and double quotes for JSX attributes (`className="..."`)
  - No semicolons
  - Trailing commas in multiline parameter lists, object literals, arrays, and function calls

**Linting:**
- ESLint `^10.15.0` flat config in `frontend/eslint.config.js`.
- Run `npm run lint` inside `frontend/` (`eslint .`).
- Active rulesets in `frontend/eslint.config.js`:
  - `@eslint/js` (`js.configs.recommended`)
  - `eslint-plugin-react-hooks` (`reactHooks.configs.flat.recommended`)
  - `eslint-plugin-react-refresh` (`reactRefresh.configs.vite`)
- Ignores `dist`, targets `**/*.{js,jsx}`, enables `globals.browser`, and parses JSX via `parserOptions.ecmaFeatures.jsx = true`.
- Because `react-refresh/only-export-components` is active, never export non-component values (such as `createContext()` objects or hook functions) from `.jsx` component/provider files; place context objects in separate `.js` files and hooks in `frontend/src/hooks/`.

## Import Organization

**Order:**
Imports are grouped in a single contiguous block at the top of each file (no blank lines separating groups) in this order:
1. React core and `react-dom` (`react`, `react-dom`, `react-dom/client`)
2. Third-party routing and animation (`react-router`, `motion/react`)
3. Icon imports from `lucide-react` (alphabetized)
4. Internal modules using relative paths (`../../hooks/...`, `../../data/...`, `../../motion/...`, `../../utils/...`, `../ui/...`, `./...`)
5. CSS imports (`./index.css`)

Example from `frontend/src/components/ui/Drawer.jsx`:
```javascript
import { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useOverlayBehavior } from '../../hooks/useOverlayBehavior'
import { DRAWER_SPRING } from '../../motion/transitions'
import { overlayBackdropVariants } from '../../motion/variants'
import { cn } from '../../utils/cn'
import { Button } from './Button'
```

**Path Aliases:**
- None configured (`frontend/vite.config.js` defines no `resolve.alias`). Use relative imports (`./`, `../`, `../../`).
- Omit `.js`/`.jsx` extensions on internal imports (only `frontend/src/main.jsx` includes explicit `.jsx` extensions for `./context/StorefrontContext.jsx`, `./context/ThemeContext.jsx`, and `./App.jsx`).

## Error Handling

**Patterns:**
- **Context boundary guards:** Every context consumer hook checks for `null` context and throws a descriptive `Error` (`frontend/src/hooks/useStorefront.js`, `frontend/src/hooks/useTheme.js`, `frontend/src/hooks/useToast.js`):
  ```javascript
  export function useStorefront() {
    const context = useContext(StorefrontContext)
    if (!context) {
      throw new Error('useStorefront must be used within a StorefrontProvider')
    }
    return context
  }
  ```
- **Browser API & SSR guards:** Guard `window` and `IntersectionObserver` availability before accessing DOM/media APIs (`frontend/src/context/ThemeContext.jsx`, `frontend/src/hooks/useScrollReveal.js`), and wrap `localStorage.setItem` in `try/catch` to ignore storage restrictions (`frontend/src/context/ThemeContext.jsx`).
- **Form validation:** Forms use `noValidate` with controlled state, a `validate()` function returning a field-keyed `errors` object, per-field error clearing on change, and `role="alert"` inline messages via `Input` (`frontend/src/features/info/ContactPage.jsx`, `frontend/src/features/home/NewsletterSection.jsx`).
- **User feedback:** Action confirmations and interactive status messages use `useToast().toast({ title, description, variant })` (`frontend/src/context/StorefrontContext.jsx`, `frontend/src/components/layout/CartPlaceholderDrawer.jsx`).
- **Error boundaries / API handling:** Not yet implemented; no React `ErrorBoundary` or HTTP client exists in `frontend/src/` or `backend/`.

## Logging

**Framework:** None (no logging library; `console.*` is not used in `frontend/src/`).

**Patterns:**
- Do not leave `console.log` statements in UI or context modules.
- Surface user-relevant events through `ToastProvider` (`frontend/src/components/ui/ToastProvider.jsx`).

## Comments

**When to Comment:**
- Keep comments minimal; use them to explain non-obvious invariants or browser workarounds (e.g., `// Ignore storage failures in restricted browsing contexts` in `frontend/src/context/ThemeContext.jsx`, or section markers like `{/* Desktop Mega Menu */}` in `frontend/src/components/layout/Navbar.jsx`).

**JSDoc/TSDoc:**
- Use concise JSDoc blocks on shared utility functions, custom hooks, and behavioral wrappers:
  - Full `@param` / `@returns` tags on utilities (`frontend/src/utils/cn.js`, `frontend/src/utils/currency.js`).
  - Short summary docblocks on hooks and structural wrappers (`frontend/src/hooks/useOverlayBehavior.js`, `frontend/src/hooks/useScrollReveal.js`, `frontend/src/components/ui/RevealSection.jsx`, `frontend/src/motion/PageTransition.jsx`).

## Function Design

**Size:**
- Components are focused and generally 25–180 lines (`Button.jsx`, `Drawer.jsx`, `ProductCard.jsx`, `CartPlaceholderDrawer.jsx`), with larger showcase/navigation files (`Navbar.jsx`, `ComponentShowcase.jsx`) structured via static config arrays at module top.

**Parameters:**
- Destructure component props in the function signature with explicit defaults (`variant = 'primary'`, `size = 'md'`, `className = ''`, `...props`), forwarding remaining DOM/ARIA attributes via `{...props}` (`frontend/src/components/ui/Button.jsx`, `frontend/src/components/ui/Input.jsx`, `frontend/src/components/ui/Badge.jsx`).
- Use an options object with defaults for multi-argument utilities and hooks (`formatINR(paise, { showDecimals = false } = {})`, `useScrollReveal({ threshold = 0.14, rootMargin = '0px 0px -40px 0px' } = {})`).
- Look up variant/size classes via module-level maps with a safe fallback (`VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary`) and compose classes with `cn()`.

**Return Values:**
- Components return JSX (or `createPortal(..., document.body)` for overlays in `frontend/src/components/ui/Modal.jsx` and `frontend/src/components/ui/Drawer.jsx`, or `null` for side-effect-only components like `frontend/src/components/layout/ScrollToTop.jsx`).
- Context providers wrap callbacks in `useCallback` and memoize context value objects with `useMemo` (`frontend/src/context/StorefrontContext.jsx`).
- Effect hooks always clean up timers, event listeners, `requestAnimationFrame`, and `IntersectionObserver` instances in their return cleanup function (`frontend/src/hooks/useOverlayBehavior.js`, `frontend/src/components/ui/ToastProvider.jsx`, `frontend/src/components/commerce/ProductCard.jsx`).

## Module Design

**Exports:**
- Prefer named exports everywhere (`export function Button`, `export const FEATURED_PRODUCTS`, `export const pageVariants`).
- `frontend/src/App.jsx` is the only default export (`export default App`), consumed by `frontend/src/main.jsx`.

**Barrel Files:**
- Used only for shared UI primitives at `frontend/src/components/ui/index.js` (`Badge`, `Button`, `Drawer`, `Input`, `Modal`, `ProductCardSkeleton`, `Skeleton`, `ToastProvider`).
- All other directories (`hooks/`, `context/`, `utils/`, `motion/`, `features/`, `components/layout/`, `components/commerce/`) are imported directly by module file path rather than through `index.js` barrels.

---

*Convention analysis: 2026-12-03*
