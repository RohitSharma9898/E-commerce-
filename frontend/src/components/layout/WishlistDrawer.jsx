import { AnimatePresence, motion } from 'motion/react'
import { Heart, ShoppingBag, Trash2 } from 'lucide-react'
import { FEATURED_PRODUCTS } from '../../data/catalog'
import { useStorefront } from '../../hooks/useStorefront'
import { listItemVariants } from '../../motion/variants'
import { formatINR } from '../../utils/currency'
import { Button } from '../ui/Button'
import { Drawer } from '../ui/Drawer'

export function WishlistDrawer({ isOpen, onClose }) {
  const { wishlistIds, toggleWishlist, addToCart, setIsCartOpen } = useStorefront()

  const savedProducts = FEATURED_PRODUCTS.filter((item) =>
    wishlistIds.includes(item.id),
  )

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Saved Wishlist"
      description={`${savedProducts.length} saved ${savedProducts.length === 1 ? 'piece' : 'pieces'}`}
      side="right"
      size="sm"
    >
      {savedProducts.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
          <div className="h-14 w-14 rounded-full border border-border bg-surface-muted flex items-center justify-center text-brand">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-xs">
            <p className="font-serif text-2xl text-ink">Your wishlist awaits</p>
            <p className="text-sm text-ink-muted">
              Select the heart icon on any product card to curate your private shortlist.
            </p>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          <AnimatePresence initial={false}>
            {savedProducts.map((product) => (
              <motion.li
                key={product.id}
                layout
                variants={listItemVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="py-4 flex gap-3.5"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-20 w-16 rounded-xl object-cover border border-border shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-serif text-base font-semibold text-ink truncate">
                      {product.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="p-1 text-ink-muted hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="font-mono text-xs font-semibold tabular-nums text-brand">
                    {formatINR(product.pricePaise)}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
                    onClick={() => {
                      addToCart(product)
                      onClose()
                      setIsCartOpen(true)
                    }}
                  >
                    Move to Bag
                  </Button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Drawer>
  )
}
