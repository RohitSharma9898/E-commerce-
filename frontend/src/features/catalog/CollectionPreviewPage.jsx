import { Link, useParams } from 'react-router'
import { ProductCard } from '../../components/commerce/ProductCard'
import { CATEGORIES, FEATURED_PRODUCTS } from '../../data/catalog'
import { cn } from '../../utils/cn'

export function CollectionPreviewPage() {
  const { categorySlug } = useParams()

  const activeCategory = CATEGORIES.find((c) => c.slug === categorySlug)
  const products = categorySlug
    ? FEATURED_PRODUCTS.filter((item) => item.categorySlug === categorySlug)
    : FEATURED_PRODUCTS

  return (
    <div className="pt-20">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand">
              {activeCategory ? `Department / ${activeCategory.featuredLabel}` : 'Complete Edit'}
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl font-medium text-ink">
              {activeCategory ? activeCategory.name : 'All Curated Collections'}
            </h1>
            <p className="text-sm sm:text-base text-ink-muted">
              {activeCategory
                ? activeCategory.tagline
                : 'Explore every electronics, apparel, horology, and home living object currently featured in the Thrive Cart edit.'}
            </p>
          </div>

          <span className="font-mono text-xs uppercase tracking-[0.16em] text-ink-muted">
            {products.length} {products.length === 1 ? 'Object' : 'Objects'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/collections"
            className={cn(
              'px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-medium border transition-colors',
              !categorySlug
                ? 'bg-ink text-ink-inverse border-ink'
                : 'bg-surface text-ink-secondary border-border hover:border-border-strong',
            )}
          >
            All
          </Link>
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={`/collections/${category.slug}`}
              className={cn(
                'px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-medium border transition-colors',
                categorySlug === category.slug
                  ? 'bg-ink text-ink-inverse border-ink'
                  : 'bg-surface text-ink-secondary border-border hover:border-border-strong',
              )}
            >
              {category.name}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  )
}
