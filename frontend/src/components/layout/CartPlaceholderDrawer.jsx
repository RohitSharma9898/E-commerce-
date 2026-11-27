import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus, ShoppingBag, Sparkles, Trash2 } from 'lucide-react'
import { useStorefront } from '../../hooks/useStorefront'
import { useToast } from '../../hooks/useToast'
import { listItemVariants } from '../../motion/variants'
import { formatINR } from '../../utils/currency'
import { Button } from '../ui/Button'
import { Drawer } from '../ui/Drawer'

const FREE_SHIPPING_THRESHOLD_PAISE = 500000

export function CartPlaceholderDrawer() {
  const { toast } = useToast()
  const {
    cartItems,
    cartSubtotalPaise,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStorefront()

  const remainingPaise = Math.max(0, FREE_SHIPPING_THRESHOLD_PAISE - cartSubtotalPaise)
  const progressPercent = Math.min(
    100,
    Math.round((cartSubtotalPaise / FREE_SHIPPING_THRESHOLD_PAISE) * 100),
  )

  return (
    <Drawer
      isOpen={isCartOpen}
      onClose={() => setIsCartOpen(false)}
      title="Shopping Bag"
      description={
        cartItems.length === 0
          ? 'Your curated bag is currently empty'
          : `${cartItems.length} curated ${cartItems.length === 1 ? 'selection' : 'selections'}`
      }
      side="right"
      size="md"
      footer={
        cartItems.length > 0 ? (
          <div className="space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Estimated Subtotal (Incl. GST)</span>
                <span className="font-mono text-base font-semibold tabular-nums text-ink">
                  {formatINR(cartSubtotalPaise)}
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Complimentary insured shipping across India above ₹5,000.
              </p>
            </div>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => {
                setIsCartOpen(false)
                toast({
                  title: 'Checkout Workflow',
                  description:
                    'Full backend cart sync & Razorpay sandbox checkout arrive in Phases 8 & 11.',
                  variant: 'info',
                })
              }}
            >
              Proceed to Checkout — {formatINR(cartSubtotalPaise)}
            </Button>
          </div>
        ) : null
      }
    >
      {cartItems.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
          <div className="h-14 w-14 rounded-full border border-border bg-surface-muted flex items-center justify-center text-brand">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-xs">
            <p className="font-serif text-2xl text-ink">Nothing in your bag yet</p>
            <p className="text-sm text-ink-muted">
              Hover over any piece on the storefront and select Add to Bag to preview
              interactive cart behavior.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-surface-muted/70 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                {remainingPaise === 0
                  ? 'Complimentary White-Glove Delivery unlocked'
                  : `Add ${formatINR(remainingPaise)} more for complimentary white-glove delivery`}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
              <div
                className="h-full bg-brand transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <ul className="divide-y divide-border">
            <AnimatePresence initial={false}>
              {cartItems.map((item) => (
                <motion.li
                  key={item.id}
                  layout
                  variants={listItemVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="py-4 flex gap-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-20 rounded-xl object-cover border border-border shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-serif text-lg font-medium text-ink truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-ink-muted truncate">{item.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-ink-muted hover:text-danger transition-colors"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-lg border border-border bg-surface">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="h-7 w-7 flex items-center justify-center text-ink-muted hover:text-ink"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="px-2.5 font-mono text-xs tabular-nums text-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="h-7 w-7 flex items-center justify-center text-ink-muted hover:text-ink"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-semibold tabular-nums text-ink">
                        {formatINR(item.pricePaise * item.quantity)}
                      </span>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}
    </Drawer>
  )
}
