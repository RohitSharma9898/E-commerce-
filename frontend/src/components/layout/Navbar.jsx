import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
} from 'lucide-react'
import { CATEGORIES, MEGA_MENU_GROUPS } from '../../data/catalog'
import { useStorefront } from '../../hooks/useStorefront'
import { useTheme } from '../../hooks/useTheme'
import { cn } from '../../utils/cn'
import { Drawer } from '../ui/Drawer'

export function Navbar({ onOpenWishlist }) {
  const { pathname } = useLocation()
  const { resolvedTheme, toggleTheme } = useTheme()
  const { cartCount, wishlistIds, setIsCartOpen, setIsSearchOpen } = useStorefront()

  const [isScrolled, setIsScrolled] = useState(false)
  const [isMegaOpen, setIsMegaOpen] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isHome = pathname === '/'
  const solidHeader = isScrolled || !isHome || isMegaOpen

  const linkClass = ({ isActive }) =>
    cn(
      'text-xs uppercase tracking-[0.16em] font-medium transition-colors py-1 border-b',
      isActive
        ? 'text-brand border-brand'
        : 'text-ink-secondary border-transparent hover:text-ink',
    )

  return (
    <header
      onMouseLeave={() => setIsMegaOpen(false)}
      className={cn(
        'fixed top-0 inset-x-0 z-40 transition-all duration-300',
        solidHeader
          ? 'bg-glass backdrop-blur-md border-b border-border shadow-xs'
          : 'bg-transparent border-b border-transparent',
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setIsMobileOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-2 rounded-xl text-ink hover:bg-surface-muted transition-colors"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            <div
              className="relative"
              onMouseEnter={() => setIsMegaOpen(true)}
            >
              <button
                type="button"
                aria-expanded={isMegaOpen}
                aria-controls="desktop-mega-menu"
                onClick={() => setIsMegaOpen((prev) => !prev)}
                className={cn(
                  'inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] font-medium py-1 transition-colors',
                  isMegaOpen ? 'text-brand' : 'text-ink-secondary hover:text-ink',
                )}
              >
                <span>Collections</span>
                <ChevronDown
                  className={cn(
                    'h-3.5 w-3.5 transition-transform duration-200',
                    isMegaOpen && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>
            </div>

            <NavLink to="/about" className={linkClass}>
              Maison
            </NavLink>
            <NavLink to="/contact" className={linkClass}>
              Concierge
            </NavLink>
          </nav>
        </div>

        <Link
          to="/"
          onClick={() => setIsMegaOpen(false)}
          className="flex flex-col items-center text-center group"
        >
          <span className="font-serif text-2xl sm:text-[28px] font-semibold tracking-[0.04em] text-ink leading-none">
            THRIVE CART
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.34em] text-brand mt-1">
            Curated Objects
          </span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search collections"
            className="h-10 w-10 rounded-full flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-surface-muted/80 transition-colors"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            className="hidden sm:flex h-10 w-10 rounded-full items-center justify-center text-ink-secondary hover:text-ink hover:bg-surface-muted/80 transition-colors"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Open wishlist (${wishlistIds.length} saved)`}
            className="relative h-10 w-10 rounded-full flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-surface-muted/80 transition-colors"
          >
            <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1.5 right-1.5 h-4 min-w-4 px-1 rounded-full bg-brand text-white font-mono text-[10px] font-semibold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open shopping bag (${cartCount} items)`}
            className="relative inline-flex items-center gap-2 h-10 px-3 sm:px-4 rounded-full border border-border-strong bg-surface/80 text-ink hover:border-brand transition-colors"
          >
            <ShoppingBag className="h-4 w-4 text-brand" aria-hidden="true" />
            <span className="hidden sm:inline text-xs uppercase tracking-[0.14em] font-medium">
              Bag
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu */}
      {isMegaOpen && (
        <div
          id="desktop-mega-menu"
          className="hidden lg:block border-t border-border bg-surface/98 backdrop-blur-lg shadow-lg"
        >
          <div className="mx-auto max-w-7xl px-8 py-10 grid grid-cols-12 gap-8">
            <div className="col-span-8 grid grid-cols-4 gap-6">
              {MEGA_MENU_GROUPS.map((group) => (
                <div key={group.slug} className="space-y-3">
                  <Link
                    to={`/collections/${group.slug}`}
                    onClick={() => setIsMegaOpen(false)}
                    className="block font-serif text-lg font-semibold text-ink hover:text-brand transition-colors"
                  >
                    {group.title}
                  </Link>
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li key={item.label}>
                        <Link
                          to={item.to}
                          onClick={() => setIsMegaOpen(false)}
                          className="text-sm text-ink-muted hover:text-ink transition-colors"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="col-span-4 rounded-2xl border border-border bg-surface-muted p-5 flex items-center gap-4">
              <img
                src={CATEGORIES[0].image}
                alt={CATEGORIES[0].name}
                className="h-28 w-24 rounded-xl object-cover shrink-0 border border-border"
              />
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-brand">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Seasonal Capsule
                </span>
                <p className="font-serif text-xl font-semibold text-ink leading-tight">
                  The Autumn Atelier Edit
                </p>
                <Link
                  to="/collections"
                  onClick={() => setIsMegaOpen(false)}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] font-medium text-brand hover:underline"
                >
                  View All Pieces
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <Drawer
        isOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        title="Thrive Cart"
        description="Curated Multi-Category Atelier"
        side="left"
        size="sm"
        footer={
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.14em] text-ink-muted">
              Appearance
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
            >
              {resolvedTheme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" /> Light Mode
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" /> Dark Mode
                </>
              )}
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted mb-2">
              Navigate
            </p>
            {[
              { label: 'Home', to: '/' },
              { label: 'All Collections', to: '/collections' },
              { label: 'Maison / About', to: '/about' },
              { label: 'Client Concierge', to: '/contact' },
              { label: 'Design System', to: '/design-system' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setIsMobileOpen(false)}
                className="flex items-center justify-between py-2.5 text-base font-serif font-medium text-ink border-b border-border/60 hover:text-brand"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              </Link>
            ))}
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              Departments
            </p>
            <div className="grid grid-cols-1 gap-2">
              {CATEGORIES.map((category) => (
                <Link
                  key={category.id}
                  to={`/collections/${category.slug}`}
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-3 p-2 rounded-xl border border-border bg-surface-muted/60 hover:border-brand transition-colors"
                >
                  <img
                    src={category.image}
                    alt=""
                    className="h-12 w-10 rounded-lg object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-ink">{category.name}</p>
                    <p className="text-xs text-ink-muted">{category.itemCount} objects</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Drawer>
    </header>
  )
}
