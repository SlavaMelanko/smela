import { Tooltip, TooltipContent, TooltipTrigger } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'
import { Star, StarHalf } from 'lucide-react'

const MAX_STARS = 5

const FILLED = 'fill-amber-400 text-amber-400'

// Before: 3.5
// After: ['full', 'full', 'full', 'half', 'empty']
const toStars = rating =>
  Array.from({ length: MAX_STARS }, (_, index) => {
    if (rating >= index + 1) {
      return 'full'
    }

    return rating >= index + 0.5 ? 'half' : 'empty'
  })

// The half star is drawn over an empty one, so its outline stays whole
const RatingStar = ({ kind }) => (
  <span aria-hidden data-star={kind} className='relative size-4'>
    <Star
      className={cn('size-4', kind === 'full' ? FILLED : 'text-white/60')}
    />
    {kind === 'half' && (
      <StarHalf className={cn('absolute inset-0 size-4', FILLED)} />
    )}
  </span>
)

export const MapRating = ({ rating, className }) => {
  const { t } = useLocale()

  if (rating == null) {
    return null
  }

  const label = t('map.rating', { count: rating })

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <div
            role='img'
            aria-label={label}
            className={cn('flex gap-0.5', className)}
          />
        }
      >
        {toStars(rating).map((kind, index) => (
          <RatingStar key={index} kind={kind} />
        ))}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
