import { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useOverlayBehavior } from '../../hooks/useOverlayBehavior'
import { DRAWER_SPRING } from '../../motion/transitions'
import { overlayBackdropVariants } from '../../motion/variants'
import { cn } from '../../utils/cn'
import { Button } from './Button'

const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
}

export function Drawer({
  isOpen,
  onClose,
  title,
  description,
  side = 'right',
  size = 'md',
  footer = null,
  closeOnBackdrop = true,
  className = '',
  children,
}) {
  const panelRef = useRef(null)
  const titleId = useId()
  const descId = useId()

  useOverlayBehavior({ isOpen, onClose, panelRef })

  const hiddenX = side === 'left' ? '-100%' : '100%'

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className={cn(
            'fixed inset-0 z-50 flex',
            side === 'left' ? 'justify-start' : 'justify-end',
          )}
          role="presentation"
        >
          <motion.div
            variants={overlayBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            aria-hidden="true"
            onClick={closeOnBackdrop ? onClose : undefined}
          />

          <motion.div
            ref={panelRef}
            initial={{ x: hiddenX, opacity: 0.96 }}
            animate={{ x: 0, opacity: 1, transition: DRAWER_SPRING }}
            exit={{
              x: hiddenX,
              opacity: 0.96,
              transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-describedby={description ? descId : undefined}
            tabIndex={-1}
            className={cn(
              'relative z-10 h-full w-full bg-surface text-ink shadow-lg',
              'flex flex-col focus:outline-none',
              side === 'left' ? 'border-r border-border' : 'border-l border-border',
              SIZE_CLASSES[size] || SIZE_CLASSES.md,
              className,
            )}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-border">
              <div className="space-y-1">
                {title && (
                  <h2 id={titleId} className="text-lg font-semibold text-ink">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descId} className="text-sm text-ink-muted">
                    {description}
                  </p>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                aria-label="Close drawer"
                className="-mr-2 -mt-1 shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

            {footer && (
              <div className="px-6 py-4 border-t border-border bg-surface-muted/50">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
