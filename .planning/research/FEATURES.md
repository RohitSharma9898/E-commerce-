# Feature Research

**Domain:** Full-Stack Luxury E-Commerce Platform
**Researched:** 2026-12-06
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features real customers and store operators assume exist in a production luxury e-commerce store.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Persistent Catalog & Categories API | Storefront cannot rely on 8 hardcoded items (`catalog.js`) | MEDIUM | Paginated `/api/products`, category filtering, sorting, search |
| Product Detail Page (PDP) + Variants | Luxury items need multiple photos, descriptions, and size/color/finish selection with stock visibility | MEDIUM | Currently missing `/products/:slug` route (`CONCERNS.md`) |
| Customer Auth (Register/Login/Logout/Refresh) | Needed for order history, saved addresses, and persistent cart/wishlist | MEDIUM | JWT access + HttpOnly refresh token rotation; RBAC (`CUSTOMER`, `ADMIN`) |
| Persistent Cart + Guest Merge | Refreshing the page must not wipe the shopping bag; guest items must survive sign-in | MEDIUM | `localStorage` guest persistence + server `POST /api/cart/merge` on auth |
| Persistent Wishlist | Saved luxury items must persist across devices/sessions for logged-in users | LOW | Sync with PostgreSQL wishlist table when authenticated; guest fallback locally |
| Shipping Address & Checkout Flow | Real purchase requires address validation, shipping calculation, and order summary | MEDIUM | Reuse free-shipping threshold (`500000` paise / ₹5,000) server-side |
| Razorpay Payment + Server Verification | Must create Razorpay order server-side and verify HMAC signature + webhook | HIGH | Never trust client payment success callback alone |
| Order History & Status Tracking | Customers expect confirmation, order numbers, line-item snapshots, and fulfillment state | MEDIUM | `Pending`, `Paid`, `Processing`, `Shipped`, `Delivered`, `Cancelled` |
| Admin Catalog & Inventory CRUD | Operators need to add/edit/archive products, variants, SKUs, and stock counts | MEDIUM | Protected by `ADMIN` role middleware |
| Admin Order Management | Operators need to inspect orders, payment status, and update fulfillment states | MEDIUM | Validated state-transition rules + audit timestamps |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Promo / Coupon Code Engine | Supports seasonal luxury drops and VIP incentives with server-side validation | MEDIUM | Percent or fixed-paise discounts, expiry, usage limits, min-order checks |
| Admin Sales & Low-Stock Dashboard | Instant operational visibility into revenue, order volume, and low-inventory variants | MEDIUM | Aggregated PostgreSQL queries on orders and variant stock thresholds |
| Admin Customer Management | View customer directory, order counts, total spend, and account status | LOW | Read-only + safe account status controls (`ADMIN` only) |
| Atomic Stock Reservation / Concurrency Safety | Prevents overselling limited luxury inventory during concurrent checkouts | HIGH | PostgreSQL transactions + conditional atomic stock decrement (`stock >= qty`) |
| Editorial Continuity & Motion Polish | Preserves atelier typography, dark/light tokens, and smooth transitions with lazy loading | LOW | Fix `CONCERNS.md` overlay/a11y/bundle gaps without altering visual aesthetic |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Client-side total calculation sent to payment API | Fast to prototype | Exposes checkout to trivial price/discount tampering | Send only `{ variantId, quantity, addressId, promoCode }` and calculate everything in DB |
| Anonymous guest checkout without account | Slightly shorter first purchase | Fragments order history, complicates saved addresses & webhook/refund attribution | Frictionless guest `localStorage` cart + fast login/signup merge right at checkout |
| Direct cloud file upload pipeline in v1 | Nice-to-have for admin media | Adds S3/Cloudinary IAM/CORS/cleanup complexity before core commerce works | Support validated multi-image URLs + curated local assets in v1; add S3/Cloudinary in v2 |
| Real-time WebSocket stock tickers / chat | Sounds "live" | Unnecessary infra overhead for single-brand storefront | Standard HTTP stock validation at add-to-cart and checkout transaction time |

## Feature Dependencies

```text
PostgreSQL + Express Foundation
  ├──> Auth (JWT + RBAC + Refresh Rotation)
  │      ├──> Saved Addresses
  │      ├──> Persistent Cart & Guest Merge ──> Promo Validation ──> Razorpay Checkout & Webhooks ──> Customer Orders
  │      ├──> Persistent Wishlist
  │      └──> Admin RBAC Gate ──> Admin Product/Variant CRUD & Stock
  │                             ├──> Admin Order Fulfillment Workflow
  │                             ├──> Admin Promo/Coupon Management
  │                             └──> Admin Sales & Customer Metrics
  └──> Catalog & Variant API ──> Storefront API Integration & PDP (`/products/:slug`)
```

## MVP Definition

### Launch With (v1)
- [ ] Hardened frontend shell (ErrorBoundary, overlay focus/scroll-lock fix, `ThemeContext` guard, `/design-system` dev-gated, code splitting)
- [ ] Express 5 + Prisma 7 + PostgreSQL 16 API with security middleware and seed catalog
- [ ] JWT Auth (register, login, refresh rotation, logout, profile, RBAC)
- [ ] Catalog API + Product Detail Page (`/products/:slug`) with variants and multi-image gallery
- [ ] Persistent guest/user Cart (with login merge) + Wishlist
- [ ] Promo codes + Shipping addresses + Razorpay checkout + signature/webhook verification + atomic inventory decrement
- [ ] Customer order history & detail view
- [ ] Admin dashboard (metrics, products/categories/variants CRUD, orders fulfillment, customers, promos)
- [ ] Automated backend + frontend test suite

### Future Consideration (v2+)
- Direct S3/Cloudinary image upload widget in Admin
- Transactional email provider (Resend/SES) for order receipts & password reset emails
- Product reviews, multi-currency display, and Redis read caching

---
*Feature research for: Luxury E-Commerce Platform*
*Researched: 2026-12-06*
