import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'

const VARIANT_CLASSES = {
  primary:
    'bg-brand text-white hover:bg-brand-hover shadow-xs border border-transparent',
  secondary:
    'bg-surface-muted text-ink hover:bg-surface-hover border border-border',
  outline:
    'bg-transparent text-ink border border-border-strong hover:bg-surface-muted',
  ghost:
    'bg-transparent text-ink-secondary hover:text-ink hover:bg-surface-muted border border-transparent',
  danger:
    'bg-danger text-white hover:opacity-90 shadow-xs border border-transparent',
}

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-base gap-2.5 rounded-xl',
  icon: 'h-10 w-10 p-0 rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  isLoading = false,
  disabled = false,
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  children,
  ...props
}) {
  const isDisabled = disabled || isLoading

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={cn(
        'inline-flex items-center justify-center font-medium select-none',
        'transition-all duration-150 ease-out active:scale-[0.98]',
        'disabled:opacity-50 disabled:pointer-events-none',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      {children}
      {!isLoading && rightIcon && (
        <span className="inline-flex shrink-0">{rightIcon}</span>
      )}
    </button>
  )
}
