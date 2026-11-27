import { Link } from 'react-router'
import { ArrowRight, Compass, Gem, Layers } from 'lucide-react'
import { RevealSection } from '../../components/ui/RevealSection'
import { EDITORIAL_MEDIA } from '../../data/catalog'

const PILLARS = [
  {
    icon: Gem,
    title: 'Material Integrity',
    description:
      'We partner directly with acoustic engineers, woolen mills, leather workshops, and ceramicists who refuse synthetic shortcuts.',
  },
  {
    icon: Compass,
    title: 'Cross-Category Harmony',
    description:
      'Technology, wardrobe, carry, and home should share a single visual quietness—designed to sit effortlessly on the same table.',
  },
  {
    icon: Layers,
    title: 'Built to Age Well',
    description:
      'From vegetable-tanned saddle leather to honed travertine and solid brass, every piece develops character with years of use.',
  },
]

export function AboutPage() {
  return (
    <div className="pt-20">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
        <div className="max-w-3xl space-y-5">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand">
            The Maison / Our Story
          </p>
          <h1 className="font-serif text-5xl sm:text-6xl font-medium text-ink leading-[1.05]">
            A Counterpoint to Cluttered Commerce.
          </h1>
          <p className="text-base sm:text-lg text-ink-secondary leading-relaxed">
            Thrive Cart was conceived in Bengaluru with a simple conviction: modern
            multi-category shopping deserves the restraint, provenance, and tactile grace
            of an architectural gallery—not an endless algorithmic marketplace.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-border bg-surface-muted shadow-md">
          <img
            src={EDITORIAL_MEDIA.atelierShowroom}
            alt="Thrive Cart showroom gallery space"
            className="w-full aspect-[16/9] max-h-[520px] object-cover"
          />
        </div>
      </section>

      <RevealSection className="border-t border-border bg-surface/55">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 space-y-12">
          <div className="max-w-xl space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand">
              Curatorial Pillars
            </p>
            <h2 className="font-serif text-4xl font-medium text-ink">
              How Every Object Earns Its Place
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-border bg-surface p-7 space-y-4 shadow-xs"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-serif text-2xl font-medium text-ink">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </RevealSection>

      <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="rounded-3xl border border-border bg-surface p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-brand">
              Visit or Inquire
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-ink">
              Experience the Collection in Person or Online.
            </h2>
            <p className="text-sm text-ink-muted">
              Speak with our Bengaluru concierge for sizing, bespoke gifting, or acoustic
              listening appointments.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-ink text-ink-inverse text-xs uppercase tracking-[0.16em] font-medium hover:opacity-90"
            >
              Explore Collections
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full border border-border-strong text-xs uppercase tracking-[0.16em] font-medium text-ink hover:border-brand hover:text-brand"
            >
              Contact Concierge
            </Link>
          </div>
        </div>
      </RevealSection>
    </div>
  )
}
