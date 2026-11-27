import { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useOverlayBehavior } from '../../hooks/useOverlayBehavior'
import { modalPanelVariants, overlayBackdropVariants } from '../../motion/variants'
import { cn } from '../../utils/cn'
import { Button } from './Button'

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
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

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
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
            variants={modalPanelVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-describedby={description ? descId : undefined}
            tabIndex={-1}
            className={cn(
              'relative z-10 w-full bg-surface text-ink border border-border rounded-2xl shadow-lg',
              'flex flex-col max-h-[90vh] overflow-hidden focus:outline-none',
              SIZE_CLASSES[size] || SIZE_CLASSES.md,
              className,
            )}
          >
            {(title || description) && (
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
                  aria-label="Close modal"
                  className="-mr-2 -mt-1 shrink-0"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

            {footer && (
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-surface-muted/50">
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
