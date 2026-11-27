import { cn } from '../../utils/cn'

const VARIANT_CLASSES = {
  rectangular: 'rounded-xl',
  text: 'rounded-md h-4',
  circular: 'rounded-full',
}

export function Skeleton({ variant = 'rectangular', className = '', ...props }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'tc-skeleton',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.rectangular,
        className,
      )}
      {...props}
    />
  )
}

export function ProductCardSkeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-2xl border border-border bg-surface p-3.5 space-y-3.5',
        className,
      )}
    >
      <Skeleton className="w-full aspect-[4/5] rounded-xl" />
      <div className="space-y-2 px-0.5">
        <div className="flex items-center justify-between gap-2">
          <Skeleton variant="text" className="w-20 h-3" />
          <Skeleton variant="text" className="w-12 h-3" />
        </div>
        <Skeleton variant="text" className="w-4/5 h-4" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton variant="text" className="w-24 h-5" />
          <Skeleton className="w-9 h-9 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
