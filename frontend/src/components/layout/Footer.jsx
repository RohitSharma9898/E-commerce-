import { Link } from 'react-router'
import { CATEGORIES } from '../../data/catalog'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-surface-muted/45 text-ink">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-4">
          <div>
            <p className="font-serif text-2xl font-semibold tracking-[0.04em] text-ink">
              THRIVE CART
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-brand mt-1">
              Objects of Quiet Permanence
            </p>
          </div>
          <p className="text-sm text-ink-muted leading-relaxed max-w-sm">
            An editorial destination uniting precision personal audio, refined wardrobe
            staples, vegetable-tanned carry goods, and architectural home objects—curated
            for modern Indian living.
          </p>
        </div>

        <div className="md:col-span-2 space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
            Collections
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/collections" className="text-ink-secondary hover:text-brand transition-colors">
                All Pieces
              </Link>
            </li>
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link
                  to={`/collections/${category.slug}`}
                  className="text-ink-secondary hover:text-brand transition-colors"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
            The Maison
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/about" className="text-ink-secondary hover:text-brand transition-colors">
                Our Philosophy &amp; Craft
              </Link>
            </li>
            <li>
              <Link to="/contact" className="text-ink-secondary hover:text-brand transition-colors">
                Private Client Concierge
              </Link>
            </li>
            <li>
              <Link to="/design-system" className="text-ink-secondary hover:text-brand transition-colors">
                Design System &amp; Tokens
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
            Atelier Concierge
          </p>
          <div className="space-y-2 text-sm text-ink-muted">
            <p>Bengaluru Flagship • Indiranagar 100ft Rd</p>
            <p>Mon – Sat, 10:30 AM – 7:30 PM IST</p>
            <p className="font-mono text-xs text-ink">concierge@thrivecart.in</p>
            <p className="text-xs">
              All pricing displayed in INR (₹) inclusive of applicable taxes.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-muted">
          <p>&copy; {year} Thrive Cart. Crafted with restraint.</p>
          <div className="flex items-center gap-6">
            <span>Insured Pan-India Delivery</span>
            <span>Razorpay Ready</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
