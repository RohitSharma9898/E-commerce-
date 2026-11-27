import { useId } from 'react'
import { cn } from '../../utils/cn'

const SIZE_CLASSES = {
  sm: 'h-9 text-xs rounded-lg',
  md: 'h-11 text-sm rounded-xl',
  lg: 'h-12 text-base rounded-xl',
}

export function Input({
  label,
  hint,
  error,
  id,
  size = 'md',
  leftIcon = null,
  rightElement = null,
  fullWidth = true,
  required = false,
  disabled = false,
  className = '',
  inputClassName = '',
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-ink flex items-center gap-1"
        >
          <span>{label}</span>
          {required && (
            <span className="text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 inline-flex text-ink-muted"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full bg-surface text-ink placeholder:text-ink-muted/70',
            'border transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-brand/25',
            error
              ? 'border-danger focus:border-danger focus:ring-danger/20'
              : 'border-border-strong hover:border-ink-muted focus:border-brand',
            'disabled:bg-surface-muted disabled:text-ink-muted disabled:cursor-not-allowed',
            SIZE_CLASSES[size] || SIZE_CLASSES.md,
            leftIcon ? 'pl-10' : 'pl-3.5',
            rightElement ? 'pr-10' : 'pr-3.5',
            inputClassName,
          )}
          {...props}
        />

        {rightElement && (
          <span className="absolute right-2.5 inline-flex items-center">
            {rightElement}
          </span>
        )}
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}

      {!error && hint && (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
