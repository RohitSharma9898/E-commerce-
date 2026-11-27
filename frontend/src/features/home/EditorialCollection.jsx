import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { RevealSection } from '../../components/ui/RevealSection'
import { EDITORIAL_MEDIA } from '../../data/catalog'

export function EditorialCollection() {
  return (
    <RevealSection className="border-t border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-surface-muted shadow-md">
              <img
                src={EDITORIAL_MEDIA.atelierShowroom}
                alt="Thrive Cart architectural gallery showroom"
                loading="lazy"
                className="w-full aspect-[16/10] object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto rounded-2xl bg-glass backdrop-blur-md border border-border px-5 py-3.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brand">
                  Curatorial Standard
                </p>
                <p className="font-serif text-lg font-medium text-ink">
                  Indiranagar Atelier • Materiality Archive
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand">
              03 / The Autumn Capsule
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium text-ink leading-[1.08]">
              Designed Across Borders, United by Tactile Craft.
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              Rather than flooding you with thousands of disposable listings, Thrive Cart
              curates a disciplined edit across technology, apparel, leather goods, and
              living—testing every surface, hinge, stitch, and glaze before it enters the
              catalog.
            </p>

            <dl className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                  Materials
                </dt>
                <dd className="font-serif text-xl font-medium text-ink mt-1">
                  Travertine, Cashmere, Brass
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                  Origin Standard
                </dt>
                <dd className="font-serif text-xl font-medium text-ink mt-1">
                  Small-Batch Makers
                </dd>
              </div>
            </dl>

            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-medium text-brand hover:underline"
              >
                Read the Maison Story
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </RevealSection>
  )
}
