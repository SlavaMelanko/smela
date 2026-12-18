import { Tooltip, TooltipContent, TooltipTrigger } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'
import { Star, StarHalf } from 'lucide-react'

const MAX_STARS = 5

const FILLED = 'fill-amber-400 text-amber-400'

const toStarKind = (rating, position) => {
  if (rating >= position) {
    return 'full'
  }

  return rating >= position - 0.5 ? 'half' : 'empty'
}

// Before: 3.5
// After: [{ position: 1, kind: 'full' }, …, { position: 4, kind: 'half' }, { position: 5, kind: 'empty' }]
const toStars = rating =>
  Array.from({ length: MAX_STARS }, (_, index) => {
    const position = index + 1

    return { position, kind: toStarKind(rating, position) }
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

  // The tooltip lets the pointer through to the card, so the card keeps its hover zoom
  return (
    <Tooltip disableHoverablePopup>
      <TooltipTrigger
        render={<div className={cn('flex gap-0.5', className)} />}
      >
        {toStars(rating).map(({ position, kind }) => (
          <RatingStar key={position} kind={kind} />
        ))}
        <span className='sr-only'>{label}</span>
      </TooltipTrigger>
      <TooltipContent className='pointer-events-none'>{label}</TooltipContent>
    </Tooltip>
  )
}
