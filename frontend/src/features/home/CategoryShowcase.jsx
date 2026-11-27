import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { RevealSection } from '../../components/ui/RevealSection'
import { CATEGORIES } from '../../data/catalog'

export function CategoryShowcase() {
  return (
    <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="space-y-3 max-w-xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand">
            01 / Curated Departments
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-medium text-ink leading-tight">
            Four Disciplines of Modern Living
          </h2>
        </div>
        <Link
          to="/collections"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-medium text-ink hover:text-brand transition-colors self-start md:self-auto border-b border-border-strong pb-1"
        >
          View Full Directory
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {CATEGORIES.map((category, index) => (
          <Link
            key={category.id}
            to={`/collections/${category.slug}`}
            className="group relative flex flex-col rounded-2xl border border-border bg-surface overflow-hidden hover:border-brand/60 transition-all duration-300 shadow-xs hover:shadow-md"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-surface-muted">
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
              />
              <span className="absolute top-3.5 left-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/90 bg-black/35 backdrop-blur-xs px-2.5 py-1 rounded-full">
                0{index + 1} • {category.featuredLabel}
              </span>
              <span className="absolute bottom-3.5 right-3.5 h-9 w-9 rounded-full bg-white/90 text-[#18181B] flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            <div className="p-5 space-y-1.5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-2xl font-medium text-ink group-hover:text-brand transition-colors">
                  {category.name}
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed mt-1">
                  {category.tagline}
                </p>
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand pt-3">
                {category.itemCount} Curated Objects
              </p>
            </div>
          </Link>
        ))}
      </div>
    </RevealSection>
  )
}
