import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { FAST_TRANSITION } from '../../motion/transitions'
import { cn } from '../../utils/cn'
import { ToastContext } from './toastContext'

const VARIANT_CONFIG = {
  info: {
    icon: Info,
    iconClass: 'text-info',
    borderClass: 'border-border',
  },
  success: {
    icon: CheckCircle2,
    iconClass: 'text-success',
    borderClass: 'border-success/30',
  },
  warning: {
    icon: AlertTriangle,
    iconClass: 'text-warning',
    borderClass: 'border-warning/30',
  },
  error: {
    icon: XCircle,
    iconClass: 'text-danger',
    borderClass: 'border-danger/30',
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timersRef = useRef(new Map())
  const counterRef = useRef(0)

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    ({ title, description, variant = 'info', duration = 4000 }) => {
      counterRef.current += 1
      const id = `toast-${counterRef.current}`

      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }])

      if (duration > 0) {
        const timer = window.setTimeout(() => {
          dismiss(id)
        }, duration)
        timersRef.current.set(id, timer)
      }

      return id
    },
    [dismiss],
  )

  useEffect(() => {
    const activeTimers = timersRef.current
    return () => {
      activeTimers.forEach((timer) => window.clearTimeout(timer))
      activeTimers.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}

      <div
        aria-live="polite"
        aria-relevant="additions removals"
        className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2.5 sm:w-96 pointer-events-none"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const config = VARIANT_CONFIG[item.variant] || VARIANT_CONFIG.info
            const Icon = config.icon

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: FAST_TRANSITION }}
                exit={{ opacity: 0, y: 8, scale: 0.97, transition: { duration: 0.16 } }}
                role="status"
                className={cn(
                  'pointer-events-auto flex items-start gap-3 p-4 rounded-2xl',
                  'bg-surface text-ink border shadow-md',
                  config.borderClass,
                )}
              >
                <Icon
                  className={cn('h-5 w-5 shrink-0 mt-0.5', config.iconClass)}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0 space-y-0.5">
                  {item.title && (
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                  )}
                  {item.description && (
                    <p className="text-xs text-ink-muted leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  aria-label="Dismiss notification"
                  className="p-1 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
