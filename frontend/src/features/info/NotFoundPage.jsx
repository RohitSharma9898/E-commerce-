import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="pt-20 min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md space-y-5">
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-brand">
          404 / Uncatalogued Route
        </p>
        <h1 className="font-serif text-5xl font-medium text-ink">
          Page Not Found
        </h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          The page you requested has moved or does not exist in this edition of Thrive
          Cart.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-ink text-ink-inverse text-xs uppercase tracking-[0.16em] font-medium hover:opacity-90"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return to Homepage
        </Link>
      </div>
    </div>
  )
}
