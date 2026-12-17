import { cn } from '@ui/lib/utils'

export const MapGrid = ({ className, ...props }) => (
  <ul
    className={cn(
      'grid w-full grid-cols-1 content-start gap-4 sm:grid-cols-2 lg:grid-cols-3',
      className
    )}
    {...props}
  />
)
