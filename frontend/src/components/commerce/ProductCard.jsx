import { useEffect, useRef, useState } from 'react'
import { Check, Heart, Plus } from 'lucide-react'
import { motion } from 'motion/react'
import { useStorefront } from '../../hooks/useStorefront'
import { TACTILE_SPRING } from '../../motion/transitions'
import { cn } from '../../utils/cn'
import { formatINR } from '../../utils/currency'
import { Badge } from '../ui/Badge'

export function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlistIds, setIsCartOpen } = useStorefront()
  const isWishlisted = wishlistIds.includes(product.id)
  const [justAdded, setJustAdded] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleQuickAdd = () => {
    addToCart(product)
    setJustAdded(true)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1200)
    setIsCartOpen(true)
  }

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border bg-surface-muted transition-all duration-300 group-hover:border-brand/55 group-hover:shadow-md">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-0"
        />
        {product.hoverImage && (
          <img
            src={product.hoverImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 scale-105 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-100"
          />
        )}

        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          {product.badge ? (
            <Badge
              variant={product.badgeVariant || 'default'}
              size="sm"
              className="backdrop-blur-xs"
            >
              {product.badge}
            </Badge>
          ) : (
            <span />
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            transition={TACTILE_SPRING}
            onClick={() => toggleWishlist(product)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            className={cn(
              'h-9 w-9 rounded-full border backdrop-blur-sm flex items-center justify-center transition-colors duration-200',
              isWishlisted
                ? 'bg-surface border-brand text-brand shadow-xs'
                : 'bg-surface/85 border-border text-ink-muted hover:text-ink hover:border-border-strong',
            )}
          >
            <motion.span
              animate={{ scale: isWishlisted ? [1, 1.24, 1] : 1 }}
              transition={{ duration: 0.28 }}
              className="inline-flex"
            >
              <Heart
                className={cn('h-4 w-4', isWishlisted && 'fill-current')}
                aria-hidden="true"
              />
            </motion.span>
          </motion.button>
        </div>

        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={TACTILE_SPRING}
            onClick={handleQuickAdd}
            className={cn(
              'w-full h-10 rounded-xl text-xs font-medium tracking-wide uppercase flex items-center justify-center gap-2 shadow-md transition-colors',
              justAdded
                ? 'bg-brand text-white'
                : 'bg-ink text-ink-inverse hover:opacity-92',
            )}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Added to Bag
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add to Bag
              </>
            )}
          </motion.button>
        </div>
      </div>

      <div className="pt-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          <span>{product.category}</span>
          <span className="font-mono">{product.sku}</span>
        </div>

        <h3 className="font-serif text-xl font-semibold text-ink leading-snug group-hover:text-brand transition-colors">
          {product.name}
        </h3>

        <p className="text-xs text-ink-muted line-clamp-1">{product.subtitle}</p>

        <div className="pt-1 flex items-baseline gap-2.5">
          <span className="font-mono text-sm font-semibold tabular-nums text-ink">
            {formatINR(product.pricePaise)}
          </span>
          {product.compareAtPaise && (
            <span className="font-mono text-xs tabular-nums text-ink-muted line-through">
              {formatINR(product.compareAtPaise)}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  )
}
