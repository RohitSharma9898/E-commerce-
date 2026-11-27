import { Link } from 'react-router'
import { ArrowRight, Award, Lock, Sparkles } from 'lucide-react'
import { RevealSection } from '../../components/ui/RevealSection'

const PRIVILEGES = [
  {
    icon: Sparkles,
    title: 'White-Glove Dispatch',
    copy: 'Complimentary insured courier across India on orders exceeding ₹5,000.',
  },
  {
    icon: Award,
    title: 'Certified Provenance',
    copy: 'Every timepiece, audio instrument, and cashmere garment ships with serialized verification.',
  },
  {
    icon: Lock,
    title: 'Protected Checkout',
    copy: 'Verified INR transactions backed by encrypted server-side order integrity.',
  },
]

export function PromotionalBanner() {
  return (
    <RevealSection className="bg-[#151518] text-[#FAF8F4] border-y border-[#2A2930]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#D8B878]">
              04 / Private Atelier Privileges
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium text-[#FAF8F4] leading-tight">
              The Collector&rsquo;s Edition — Early Access to Numbered Releases.
            </h2>
            <p className="text-sm sm:text-base text-[#C7C2B6] leading-relaxed">
              Reserve limited-batch acoustic hardware and seasonal tailoring directly from
              our curated drops before general storefront allocation opens.
            </p>
          </div>

          <Link
            to="/collections/accessories"
            className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#C5A059] text-[#141417] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D8B878] transition-colors shrink-0 self-start lg:self-auto"
          >
            Explore Limited Editions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-[#2A2930]">
          {PRIVILEGES.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#2A2930] bg-[#1C1C21] p-6 space-y-3"
              >
                <Icon className="h-5 w-5 text-[#D8B878]" aria-hidden="true" />
                <h3 className="font-serif text-2xl font-medium text-[#FAF8F4]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#B4AFA4] leading-relaxed">{item.copy}</p>
              </div>
            )
          })}
        </div>
      </div>
    </RevealSection>
  )
}
