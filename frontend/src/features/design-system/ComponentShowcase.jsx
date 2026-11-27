import { useState } from 'react'
import {
  ArrowRight,
  Bell,
  Check,
  Eye,
  EyeOff,
  Heart,
  Layers,
  Mail,
  Monitor,
  Moon,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react'
import {
  Badge,
  Button,
  Drawer,
  Input,
  Modal,
  ProductCardSkeleton,
  Skeleton,
} from '../../components/ui'
import { useTheme } from '../../hooks/useTheme'
import { useToast } from '../../hooks/useToast'
import { formatINR } from '../../utils/currency'

const COLOR_TOKENS = [
  { name: 'Canvas (--tc-bg)', swatch: 'bg-bg border border-border-strong' },
  { name: 'Surface (--tc-surface)', swatch: 'bg-surface border border-border-strong' },
  { name: 'Muted (--tc-surface-muted)', swatch: 'bg-surface-muted border border-border-strong' },
  { name: 'Ink (--tc-ink)', swatch: 'bg-ink' },
  { name: 'Brand (--tc-brand)', swatch: 'bg-brand' },
  { name: 'Accent (--tc-accent)', swatch: 'bg-accent' },
  { name: 'Highlight (--tc-highlight)', swatch: 'bg-highlight' },
  { name: 'Success (--tc-success)', swatch: 'bg-success' },
]

const SAMPLE_PRODUCTS = [
  {
    id: 'tc-el-01',
    category: 'Electronics',
    name: 'Studio ANC Wireless Headphones',
    sku: 'TC-AUD-904',
    pricePaise: 1499900,
    compareAtPaise: 1899900,
    badge: 'New Drop',
    badgeVariant: 'brand',
  },
  {
    id: 'tc-fa-02',
    category: 'Fashion',
    name: 'Structured Merino Overshirt',
    sku: 'TC-APP-218',
    pricePaise: 549900,
    compareAtPaise: null,
    badge: 'In Stock',
    badgeVariant: 'success',
  },
  {
    id: 'tc-ac-03',
    category: 'Accessories',
    name: 'Full-Grain Leather Tech Folio',
    sku: 'TC-ACC-412',
    pricePaise: 329900,
    compareAtPaise: 399900,
    badge: 'Low Stock',
    badgeVariant: 'warning',
  },
  {
    id: 'tc-hm-04',
    category: 'Home & Living',
    name: 'Minimalist Ceramic Pour-Over Set',
    sku: 'TC-HOM-107',
    pricePaise: 279900,
    compareAtPaise: null,
    badge: 'Limited',
    badgeVariant: 'highlight',
  },
]

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

function SectionHeader({ eyebrow, title, description }) {
  return (
    <div className="space-y-1.5 border-b border-border pb-4">
      <p className="font-mono text-xs uppercase tracking-widest text-brand font-medium">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-bold text-ink">{title}</h2>
      {description && <p className="text-sm text-ink-muted max-w-2xl">{description}</p>}
    </div>
  )
}

export function ComponentShowcase() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const { toast } = useToast()

  const [isLoadingDemo, setIsLoadingDemo] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [emailValue, setEmailValue] = useState('buyer@thrivecart')
  const [showSkeletons, setShowSkeletons] = useState(false)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false)
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false)

  const emailError =
    emailValue && !emailValue.includes('.')
      ? 'Enter a valid email address including domain (e.g. name@domain.in).'
      : ''

  const triggerLoadingPreview = () => {
    setIsLoadingDemo(true)
    window.setTimeout(() => {
      setIsLoadingDemo(false)
      toast({
        title: 'Action completed',
        description: 'Button loading state verified with disabled protection.',
        variant: 'success',
      })
    }, 1200)
  }

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-40 border-b border-border bg-glass backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-xs">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base tracking-tight text-ink">
                  Thrive Cart
                </span>
                <Badge variant="brand" size="sm">
                  Design System v1
                </Badge>
              </div>
              <p className="text-xs text-ink-muted hidden sm:block">
                Phase 3 UI Primitives &amp; Token Showcase
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Color theme selector"
            className="inline-flex items-center rounded-xl border border-border bg-surface p-1 shadow-xs"
          >
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon
              const active = theme === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTheme(option.value)}
                  aria-pressed={active}
                  className={
                    active
                      ? 'inline-flex items-center gap-1.5 rounded-lg bg-brand px-2.5 py-1.5 text-xs font-medium text-white transition-colors'
                      : 'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors'
                  }
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{option.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
        <section className="rounded-3xl border border-border bg-surface p-6 sm:p-10 shadow-sm relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-soft blur-3xl"
          />
          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <Badge variant="accent" dot>
                Active Theme: {resolvedTheme}
              </Badge>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-ink leading-[1.08]">
                Architectural design system built for modern Indian commerce.
              </h1>
              <p className="text-base text-ink-muted leading-relaxed">
                Consistent design tokens, accessible keyboard-ready overlays, INR currency
                formatting, and responsive Tailwind CSS v4 primitives powering every
                upcoming Thrive Cart storefront and admin experience.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => setIsCartDrawerOpen(true)}
              >
                Preview Cart Drawer
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setIsModalOpen(true)}
              >
                Preview Modal
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="palette-heading" className="space-y-6">
          <SectionHeader
            eyebrow="01 / Foundations"
            title="Color Tokens, Elevation & Typography"
            description="Semantic CSS variables bound to Tailwind CSS v4 utilities automatically adapt between warm alabaster light mode and obsidian dark mode."
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {COLOR_TOKENS.map((token) => (
              <div
                key={token.name}
                className="rounded-2xl border border-border bg-surface p-3 space-y-2.5 shadow-xs"
              >
                <div className={`h-14 w-full rounded-xl ${token.swatch}`} />
                <p className="font-mono text-[11px] text-ink-secondary leading-snug">
                  {token.name}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-xs">
              <p className="font-mono text-xs text-ink-muted">
                Display: Plus Jakarta Sans • UI: Inter • Code/Prices: JetBrains Mono
              </p>
              <div className="space-y-2">
                <p className="font-display text-3xl font-bold text-ink">
                  Crafted for Everyday Objects
                </p>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Balanced 16px body copy for specifications, reviews, and effortless
                  reading across desktop, tablet, and mobile viewports.
                </p>
              </div>
              <div className="pt-2 border-t border-border flex flex-wrap items-baseline justify-between gap-3">
                <span className="font-mono text-xs text-ink-muted">
                  SKU: TC-AUD-904
                </span>
                <span className="font-mono text-xl font-semibold tabular-nums text-ink">
                  {formatINR(1499900)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-xs">
              <p className="font-mono text-xs text-ink-muted">Elevation &amp; Radius Scale</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[
                  ['shadow-xs', 'rounded-lg'],
                  ['shadow-sm', 'rounded-xl'],
                  ['shadow-md', 'rounded-2xl'],
                  ['shadow-lg', 'rounded-2xl'],
                ].map(([shadow, radius]) => (
                  <div
                    key={shadow}
                    className={`h-24 bg-surface border border-border ${radius} ${shadow} flex flex-col items-center justify-center p-2 text-center`}
                  >
                    <Layers className="h-4 w-4 text-brand mb-1.5" aria-hidden="true" />
                    <span className="font-mono text-[11px] text-ink-muted">{shadow}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="controls-heading" className="space-y-6">
          <SectionHeader
            eyebrow="02 / Actions & Status"
            title="Buttons & Badges"
            description="Five semantic button variants across four sizes with loading guards, plus status badges for stock, orders, and promotional tags."
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-border bg-surface p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary Action</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />}>
                  Remove
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button
                  size="icon"
                  variant="outline"
                  aria-label="Add to wishlist"
                >
                  <Heart className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="primary"
                  isLoading={isLoadingDemo}
                  onClick={triggerLoadingPreview}
                >
                  {isLoadingDemo ? 'Saving...' : 'Test Loading State'}
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap gap-2.5">
                <Badge variant="default">Default</Badge>
                <Badge variant="brand" dot>
                  Featured
                </Badge>
                <Badge variant="accent">Trending</Badge>
                <Badge variant="highlight">Festive Deal</Badge>
                <Badge variant="success" dot>
                  Delivered
                </Badge>
                <Badge variant="warning" dot>
                  Low Stock
                </Badge>
                <Badge variant="danger" dot>
                  Out of Stock
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-border">
                <Badge size="sm" variant="brand">
                  Small Tag
                </Badge>
                <Badge size="md" variant="success">
                  Verified Seller
                </Badge>
                <Badge size="md" variant="default">
                  Electronics
                </Badge>
                <Badge size="md" variant="default">
                  Apparel
                </Badge>
                <Badge size="md" variant="default">
                  Home &amp; Living
                </Badge>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="forms-heading" className="space-y-6">
          <SectionHeader
            eyebrow="03 / Forms"
            title="Accessible Inputs"
            description="Auto-linked labels, helper hints, error alerts via aria-describedby, icon slots, and clear focus rings."
          />

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Catalog Search"
              placeholder="Search headphones, apparel, decor..."
              leftIcon={<Search className="h-4 w-4" />}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              hint="Try typing a product name or SKU."
            />

            <Input
              label="Email Address"
              type="email"
              required
              leftIcon={<Mail className="h-4 w-4" />}
              value={emailValue}
              onChange={(e) => setEmailValue(e.target.value)}
              error={emailError}
              hint="Order invoices and tracking links are sent here."
            />

            <Input
              label="Account Password"
              type={showPassword ? 'text' : 'password'}
              defaultValue="ThriveCart2026"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              }
              hint="Toggle visibility using the accessible icon button."
            />

            <Input
              label="Coupon Code (Disabled State)"
              defaultValue="WELCOME500"
              disabled
              hint="Applied automatically during seasonal promotions."
            />
          </div>
        </section>

        <section aria-labelledby="overlays-heading" className="space-y-6">
          <SectionHeader
            eyebrow="04 / Overlays & Feedback"
            title="Modal, Drawers & Toast Notifications"
            description="Portaled dialogs with Escape-key handling, scroll lock, focus restoration, and aria-live toast notifications."
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-xs">
              <p className="text-sm font-semibold text-ink">Dialog &amp; Slide-Over Drawers</p>
              <p className="text-sm text-ink-muted">
                Test keyboard Escape closing, backdrop click dismissal, and focus return.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" onClick={() => setIsModalOpen(true)}>
                  Open Quick-View Modal
                </Button>
                <Button
                  variant="secondary"
                  leftIcon={<ShoppingBag className="h-4 w-4" />}
                  onClick={() => setIsCartDrawerOpen(true)}
                >
                  Right Cart Drawer
                </Button>
                <Button
                  variant="outline"
                  leftIcon={<SlidersHorizontal className="h-4 w-4" />}
                  onClick={() => setIsFilterDrawerOpen(true)}
                >
                  Left Filter Drawer
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-xs">
              <p className="text-sm font-semibold text-ink">Toast Notifications</p>
              <p className="text-sm text-ink-muted">
                Non-blocking status feedback for cart additions, stock warnings, and checkout.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Bell className="h-3.5 w-3.5" />}
                  onClick={() =>
                    toast({
                      title: 'Price drop alert',
                      description: 'Studio ANC Headphones are now ₹14,999.',
                      variant: 'info',
                    })
                  }
                >
                  Info Toast
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Check className="h-3.5 w-3.5" />}
                  onClick={() =>
                    toast({
                      title: 'Added to cart',
                      description: 'Item reserved for your current session.',
                      variant: 'success',
                    })
                  }
                >
                  Success Toast
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    toast({
                      title: 'Only 2 units left',
                      description: 'High demand in Leather Tech Folio.',
                      variant: 'warning',
                    })
                  }
                >
                  Warning Toast
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    toast({
                      title: 'Payment verification failed',
                      description: 'No charges were captured. Please retry.',
                      variant: 'error',
                    })
                  }
                >
                  Error Toast
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="cards-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
            <div className="space-y-1.5">
              <p className="font-mono text-xs uppercase tracking-widest text-brand font-medium">
                05 / Commerce Composition
              </p>
              <h2 id="cards-heading" className="text-2xl font-bold text-ink">
                Skeleton Loaders &amp; Multi-Category Card Preview
              </h2>
              <p className="text-sm text-ink-muted">
                Toggle skeleton loading states to preview smooth non-shifting layout placeholders.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSkeletons((prev) => !prev)}
            >
              {showSkeletons ? 'Show Live Cards' : 'Preview Skeleton State'}
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {showSkeletons
              ? Array.from({ length: 4 }).map((_, index) => (
                  <ProductCardSkeleton key={index} />
                ))
              : SAMPLE_PRODUCTS.map((product) => (
                  <article
                    key={product.id}
                    className="group rounded-2xl border border-border bg-surface p-3.5 space-y-3.5 shadow-xs hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="relative aspect-[4/5] rounded-xl bg-surface-muted overflow-hidden flex items-center justify-center border border-border">
                      <Sparkles
                        className="h-10 w-10 text-ink-muted/40 group-hover:scale-110 transition-transform duration-300"
                        aria-hidden="true"
                      />
                      <div className="absolute top-2.5 left-2.5">
                        <Badge variant={product.badgeVariant} size="sm">
                          {product.badge}
                        </Badge>
                      </div>
                      <button
                        type="button"
                        aria-label={`Save ${product.name} to wishlist`}
                        onClick={() =>
                          toast({
                            title: 'Saved to Wishlist',
                            description: product.name,
                            variant: 'info',
                          })
                        }
                        className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-surface/90 border border-border flex items-center justify-center text-ink-muted hover:text-danger transition-colors"
                      >
                        <Heart className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="space-y-2 px-0.5">
                      <div className="flex items-center justify-between text-xs text-ink-muted">
                        <span>{product.category}</span>
                        <span className="font-mono text-[11px]">{product.sku}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-ink line-clamp-1">
                        {product.name}
                      </h3>
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-base font-bold tabular-nums text-ink">
                            {formatINR(product.pricePaise)}
                          </span>
                          {product.compareAtPaise && (
                            <span className="font-mono text-xs tabular-nums text-ink-muted line-through">
                              {formatINR(product.compareAtPaise)}
                            </span>
                          )}
                        </div>
                        <Button
                          size="icon"
                          variant="primary"
                          aria-label={`Add ${product.name} to cart`}
                          onClick={() =>
                            toast({
                              title: 'Added to cart',
                              description: `${product.name} (${formatINR(product.pricePaise)})`,
                              variant: 'success',
                            })
                          }
                        >
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 flex items-center gap-4">
            <Skeleton variant="circular" className="h-12 w-12 shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton variant="text" className="w-48 h-4" />
              <Skeleton variant="text" className="w-full max-w-md h-3" />
            </div>
          </div>
        </section>
      </main>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Studio ANC Wireless Headphones"
        description="Accessible modal preview with keyboard Escape and backdrop dismissal."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setIsModalOpen(false)
                toast({
                  title: 'Item added from Quick View',
                  description: 'Studio ANC Wireless Headphones — ₹14,999',
                  variant: 'success',
                })
              }}
            >
              Add to Cart — {formatINR(1499900)}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="brand">Electronics</Badge>
            <Badge variant="success" dot>
              In Stock • Ships in 24h
            </Badge>
          </div>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Engineered with hybrid active noise cancellation, 40-hour battery life, and
            multi-point Bluetooth connectivity. Priced transparently in INR with GST
            included.
          </p>
          <div className="rounded-xl border border-border bg-surface-muted p-4 flex items-center justify-between">
            <span className="text-xs font-medium text-ink-muted">Selected Edition</span>
            <span className="font-mono text-sm font-semibold text-ink">
              Obsidian Matte • {formatINR(1499900)}
            </span>
          </div>
        </div>
      </Modal>

      <Drawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        title="Your Shopping Cart"
        description="Slide-over right drawer preview (1 item)"
        side="right"
        footer={
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Subtotal</span>
              <span className="font-mono font-bold tabular-nums text-ink">
                {formatINR(1499900)}
              </span>
            </div>
            <Button
              variant="primary"
              fullWidth
              onClick={() => {
                setIsCartDrawerOpen(false)
                toast({
                  title: 'Checkout begins in Phase 6 & 11',
                  description: 'Design system drawer interaction verified.',
                  variant: 'info',
                })
              }}
            >
              Proceed to Checkout
            </Button>
          </div>
        }
      >
        <div className="rounded-2xl border border-border p-4 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink">
              Studio ANC Wireless Headphones
            </p>
            <p className="text-xs text-ink-muted">Qty: 1 • Obsidian Matte</p>
          </div>
          <span className="font-mono text-sm font-semibold tabular-nums text-ink">
            {formatINR(1499900)}
          </span>
        </div>
      </Drawer>

      <Drawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        title="Filter Catalog"
        description="Slide-over left drawer preview for mobile & tablet filters"
        side="left"
        size="sm"
        footer={
          <Button
            variant="primary"
            fullWidth
            onClick={() => setIsFilterDrawerOpen(false)}
          >
            Apply Filters
          </Button>
        }
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Categories
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="brand">Electronics</Badge>
              <Badge variant="default">Fashion</Badge>
              <Badge variant="default">Accessories</Badge>
              <Badge variant="default">Home &amp; Living</Badge>
            </div>
          </div>
          <Input label="Max Price (INR)" type="number" placeholder="25000" />
        </div>
      </Drawer>
    </div>
  )
}
