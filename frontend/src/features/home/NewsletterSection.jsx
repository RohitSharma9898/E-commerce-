import { useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { RevealSection } from '../../components/ui/RevealSection'
import { useToast } from '../../hooks/useToast'

export function NewsletterSection() {
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = email.trim()

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.')
      return
    }

    setError('')
    setSubscribed(true)
    setEmail('')
    toast({
      title: 'Welcome to the Private List',
      description: 'You will receive seasonal capsule previews and release invitations.',
      variant: 'success',
    })
  }

  return (
    <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
      <div className="rounded-3xl border border-border bg-surface p-8 sm:p-14 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand">
            05 / The Private Dispatch
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium text-ink leading-tight">
            Receive Invitations to New Capsules &amp; Monograph Notes.
          </h2>
          <p className="text-sm sm:text-base text-ink-muted max-w-xl">
            Dispatched once a month. Never noisy promotions—only new object releases,
            atelier essays, and private preview access.
          </p>
        </div>

        <div className="lg:col-span-5">
          {subscribed ? (
            <div className="rounded-2xl border border-success/30 bg-success-soft p-5 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-ink">
                  Invitation Confirmed
                </p>
                <p className="text-xs text-ink-secondary">
                  Thank you for joining the Thrive Cart private dispatch.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3 items-start">
                <Input
                  type="email"
                  aria-label="Email address for private dispatch"
                  placeholder="you@domain.in"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (error) setError('')
                  }}
                  error={error}
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto shrink-0"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Subscribe
                </Button>
              </div>
              <p className="text-[11px] text-ink-muted">
                Unsubscribe at any time. Respecting your inbox and privacy.
              </p>
            </form>
          )}
        </div>
      </div>
    </RevealSection>
  )
}
