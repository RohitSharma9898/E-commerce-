import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { EDITORIAL_MEDIA } from '../../data/catalog'

export function HeroSection() {
  return (
    <section
      data-motion="hero"
      className="relative min-h-[88svh] flex items-end lg:items-center overflow-hidden border-b border-border bg-surface-muted pt-20"
    >
      {/* Full-bleed editorial still-life backdrop */}
      <div className="absolute inset-0">
        <img
          src={EDITORIAL_MEDIA.heroAtelier}
          alt="Thrive Cart sculpted wireless headphones and ceramic vessel on travertine stone"
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-bg/96 via-bg/82 to-bg/25 dark:from-bg/95 dark:via-bg/85 dark:to-bg/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-bg/90 via-transparent to-transparent lg:hidden"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
        <div className="max-w-2xl space-y-7">
          <div
            data-motion="hero-eyebrow"
            className="inline-flex items-center gap-2.5 rounded-full border border-border-strong bg-surface/80 backdrop-blur-sm px-4 py-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink">
              Autumn / Atelier Edition
            </span>
          </div>

          <h1
            data-motion="hero-title"
            className="font-serif text-5xl sm:text-6xl lg:text-7xl font-medium tracking-[-0.02em] text-ink leading-[1.02]"
          >
            Objects of{' '}
            <span className="italic font-normal text-brand">Quiet</span>{' '}
            Permanence.
          </h1>

          <p
            data-motion="hero-copy"
            className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl"
          >
            From precision acoustic instruments and tailored cashmere to horology and
            architectural stoneware—every piece is chosen for material honesty and
            enduring daily ritual.
          </p>

          <div
            data-motion="hero-actions"
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <Link
              to="/collections"
              className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-ink text-ink-inverse text-xs uppercase tracking-[0.18em] font-medium hover:opacity-90 transition-all shadow-md"
            >
              Explore the Collection
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/about"
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-border-strong bg-surface/75 backdrop-blur-sm text-xs uppercase tracking-[0.18em] font-medium text-ink hover:border-brand hover:text-brand transition-colors"
            >
              The Maison
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="pt-6 border-t border-border/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-ink-muted">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
              <span>Insured Pan-India Delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
              <span>2-Year Atelier Guarantee</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
              <span>Transparent INR Pricing</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
