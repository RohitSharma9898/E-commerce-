import { useId, useState } from 'react'
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { useToast } from '../../hooks/useToast'

const TOPICS = [
  'Product & Material Inquiry',
  'Order Assistance & Delivery',
  'Private Showroom Appointment',
  'Corporate & Bespoke Gifting',
]

export function ContactPage() {
  const { toast } = useToast()
  const topicId = useId()
  const messageId = useId()

  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: TOPICS[0],
    orderRef: '',
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (field) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Please share your full name.'
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.'
    }
    if (!form.message.trim() || form.message.trim().length < 12) {
      next.message = 'Please include at least 12 characters describing your request.'
    }
    return next
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    window.setTimeout(() => {
      setIsSubmitting(false)
      setSubmitted(true)
      toast({
        title: 'Concierge Request Received',
        description: 'Our client advisor will respond within 4 business hours.',
        variant: 'success',
      })
    }, 700)
  }

  return (
    <div className="pt-20">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="max-w-2xl space-y-4 mb-14">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand">
            Client Concierge
          </p>
          <h1 className="font-serif text-5xl sm:text-6xl font-medium text-ink leading-[1.05]">
            Attentive Guidance, Before &amp; After Every Order.
          </h1>
          <p className="text-base text-ink-secondary leading-relaxed">
            Whether you require acoustic pairing advice, garment measurements, or insured
            courier coordination anywhere in India, our advisors respond personally.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <aside className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl border border-border bg-surface p-7 space-y-6 shadow-xs">
              <div className="flex items-start gap-3.5">
                <MapPin className="h-5 w-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-serif text-xl font-medium text-ink">
                    Bengaluru Flagship Atelier
                  </p>
                  <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                    742, 100 Feet Road, Indiranagar, Bengaluru 560038, Karnataka
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-border">
                <Clock className="h-5 w-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-serif text-xl font-medium text-ink">
                    Concierge Hours
                  </p>
                  <p className="text-sm text-ink-muted mt-1">
                    Monday – Saturday • 10:30 AM – 7:30 PM IST
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-border">
                <Mail className="h-5 w-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-serif text-xl font-medium text-ink">Direct Desk</p>
                  <p className="font-mono text-xs text-ink-secondary mt-1">
                    concierge@thrivecart.in
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-border">
                <Phone className="h-5 w-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-serif text-xl font-medium text-ink">Telephone</p>
                  <p className="font-mono text-xs text-ink-secondary mt-1">
                    +91 80 4120 8890
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-7 rounded-3xl border border-border bg-surface p-7 sm:p-10 shadow-sm">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2 className="font-serif text-3xl font-medium text-ink">
                  Thank You, {form.name}
                </h2>
                <p className="text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
                  Your inquiry regarding <strong className="text-ink">{form.topic}</strong>{' '}
                  has been logged for <span className="font-mono">{form.email}</span>.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSubmitted(false)
                    setForm({
                      name: '',
                      email: '',
                      topic: TOPICS[0],
                      orderRef: '',
                      message: '',
                    })
                  }}
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Input
                    label="Full Name"
                    required
                    placeholder="Aarav Mehta"
                    value={form.name}
                    onChange={handleChange('name')}
                    error={errors.name}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    required
                    placeholder="aarav@domain.in"
                    value={form.email}
                    onChange={handleChange('email')}
                    error={errors.email}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={topicId}
                      className="text-sm font-medium text-ink"
                    >
                      Inquiry Topic
                    </label>
                    <select
                      id={topicId}
                      value={form.topic}
                      onChange={handleChange('topic')}
                      className="h-11 px-3.5 rounded-xl bg-surface text-ink text-sm border border-border-strong focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/25"
                    >
                      {TOPICS.map((topic) => (
                        <option key={topic} value={topic}>
                          {topic}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Input
                    label="Order Reference (Optional)"
                    placeholder="TC-2026-0148"
                    value={form.orderRef}
                    onChange={handleChange('orderRef')}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={messageId}
                    className="text-sm font-medium text-ink flex items-center gap-1"
                  >
                    <span>Message</span>
                    <span className="text-danger" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <textarea
                    id={messageId}
                    rows={5}
                    placeholder="Share how our concierge team can assist you..."
                    value={form.message}
                    onChange={handleChange('message')}
                    aria-invalid={Boolean(errors.message) || undefined}
                    className="w-full rounded-xl bg-surface text-ink placeholder:text-ink-muted/70 text-sm p-3.5 border border-border-strong focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/25"
                  />
                  {errors.message && (
                    <p role="alert" className="text-xs font-medium text-danger">
                      {errors.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmitting}
                  rightIcon={<Send className="h-4 w-4" />}
                >
                  {isSubmitting ? 'Dispatching...' : 'Send Concierge Inquiry'}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
