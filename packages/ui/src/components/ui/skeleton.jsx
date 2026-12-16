import { cn } from '@ui/lib/utils'

// A light band sweeps across the block. Users who prefer reduced motion see
// a static block
function Skeleton({ className, ...props }) {
  return (
    <div
      data-slot='skeleton'
      className={cn(
        'bg-muted relative overflow-hidden rounded-md before:absolute before:inset-0 before:-translate-x-full before:bg-linear-to-r before:from-transparent before:via-foreground/10 before:to-transparent motion-safe:before:animate-shimmer',
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
