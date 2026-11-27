import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowUpRight, Search, ShoppingBag } from 'lucide-react'
import { CATEGORIES, FEATURED_PRODUCTS } from '../../data/catalog'
import { useStorefront } from '../../hooks/useStorefront'
import { formatINR } from '../../utils/currency'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'

export function SearchOverlay() {
  const navigate = useNavigate()
  const { isSearchOpen, setIsSearchOpen, addToCart, setIsCartOpen } = useStorefront()
  const [query, setQuery] = useState('')

  const matches = useMemo(() => {
    const clean = query.trim().toLowerCase()
    if (!clean) return FEATURED_PRODUCTS.slice(0, 4)
    return FEATURED_PRODUCTS.filter(
      (item) =>
        item.name.toLowerCase().includes(clean) ||
        item.category.toLowerCase().includes(clean) ||
        item.subtitle.toLowerCase().includes(clean) ||
        item.sku.toLowerCase().includes(clean),
    )
  }, [query])

  const closeSearch = () => {
    setIsSearchOpen(false)
    setQuery('')
  }

  return (
    <Modal
      isOpen={isSearchOpen}
      onClose={closeSearch}
      title="Search the Atelier"
      description="Explore audio instruments, tailored outerwear, horology, and objects for living."
      size="lg"
    >
      <div className="space-y-6">
        <Input
          autoFocus
          placeholder="Search by object name, material, category, or SKU..."
          leftIcon={<Search className="h-4 w-4" />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted mr-1">
            Curated:
          </span>
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => {
                closeSearch()
                navigate(`/collections/${category.slug}`)
              }}
              className="rounded-full border border-border bg-surface-muted px-3 py-1 text-xs text-ink-secondary hover:border-brand hover:text-brand transition-colors"
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            {query.trim()
              ? `${matches.length} Matching Objects`
              : 'Highlighted Selections'}
          </p>

          {matches.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface-muted/60 p-8 text-center space-y-2">
              <p className="font-serif text-xl text-ink">No matching objects found</p>
              <p className="text-sm text-ink-muted">
                Try searching for &ldquo;Cashmere&rdquo;, &ldquo;Headphones&rdquo;,
                &ldquo;Watch&rdquo;, or &ldquo;Travertine&rdquo;.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border overflow-hidden">
              {matches.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-4 p-3.5 bg-surface hover:bg-surface-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-14 w-12 rounded-lg object-cover border border-border shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-ink-muted truncate">
                        {product.category} • {product.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-sm font-semibold tabular-nums text-ink">
                      {formatINR(product.pricePaise)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add ${product.name} to shopping bag`}
                      onClick={() => {
                        addToCart(product)
                        closeSearch()
                        setIsCartOpen(true)
                      }}
                      className="h-9 w-9 rounded-xl border border-border bg-surface-muted hover:border-brand hover:text-brand flex items-center justify-center transition-colors"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`View ${product.category} collection`}
                      onClick={() => {
                        closeSearch()
                        navigate(`/collections/${product.categorySlug}`)
                      }}
                      className="h-9 w-9 rounded-xl border border-border hover:border-brand flex items-center justify-center text-ink-muted hover:text-ink transition-colors"
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  )
}
