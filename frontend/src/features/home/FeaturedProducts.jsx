import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { ProductCard } from '../../components/commerce/ProductCard'
import { RevealSection } from '../../components/ui/RevealSection'
import { FEATURED_PRODUCTS } from '../../data/catalog'
import { cn } from '../../utils/cn'

const FILTER_TABS = [
  { slug: 'all', label: 'All Pieces' },
  { slug: 'electronics', label: 'Electronics' },
  { slug: 'fashion', label: 'Fashion' },
  { slug: 'accessories', label: 'Accessories' },
  { slug: 'home-living', label: 'Home & Living' },
]

export function FeaturedProducts() {
  const [activeSlug, setActiveSlug] = useState('all')

  const visibleProducts = useMemo(() => {
    if (activeSlug === 'all') return FEATURED_PRODUCTS
    return FEATURED_PRODUCTS.filter((item) => item.categorySlug === activeSlug)
  }, [activeSlug])

  return (
    <RevealSection className="border-t border-border bg-surface/55">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand">
              02 / Seasonal Selections
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium text-ink">
              Featured Atelier Pieces
            </h2>
            <p className="text-sm text-ink-muted">
              Hover over any piece to inspect secondary perspectives, add directly to your
              bag, or curate your private wishlist.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter featured products by category"
            className="flex flex-wrap gap-2"
          >
            {FILTER_TABS.map((tab) => {
              const active = activeSlug === tab.slug
              return (
                <button
                  key={tab.slug}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveSlug(tab.slug)}
                  className={cn(
                    'px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-medium border transition-colors',
                    active
                      ? 'bg-ink text-ink-inverse border-ink'
                      : 'bg-surface text-ink-secondary border-border hover:border-border-strong hover:text-ink',
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-14 pt-8 border-t border-border flex justify-center">
          <Link
            to="/collections"
            className="inline-flex items-center gap-2.5 h-12 px-8 rounded-full border border-border-strong bg-surface text-xs uppercase tracking-[0.18em] font-medium text-ink hover:border-brand hover:text-brand transition-colors"
          >
            Browse Complete Catalog
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </RevealSection>
  )
}
