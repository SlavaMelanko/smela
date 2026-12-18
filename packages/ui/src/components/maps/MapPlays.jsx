import { Tooltip, TooltipContent, TooltipTrigger } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'

const MAX_SHOWN_PLAYS = 3

// Shows how many matches the team played on a map, with the latest dates on hover
export const MapPlays = ({ playedAt, className }) => {
  const { t, formatDate } = useLocale()

  const label = t('map.matches', { count: playedAt.length })

  if (!playedAt.length) {
    return <span className={className}>{label}</span>
  }

  const hiddenCount = playedAt.length - MAX_SHOWN_PLAYS

  // The tooltip lets the pointer through to the card, so the card keeps its hover zoom
  return (
    <Tooltip disableHoverablePopup>
      <TooltipTrigger
        render={<span className={cn('cursor-default', className)} />}
      >
        {label}
      </TooltipTrigger>
      <TooltipContent className='pointer-events-none'>
        <ol className='list-decimal pl-4'>
          {playedAt.slice(0, MAX_SHOWN_PLAYS).map(date => (
            <li key={date}>{formatDate(date)}</li>
          ))}
        </ol>
        {hiddenCount > 0 && <p>{t('map.morePlays', { count: hiddenCount })}</p>}
      </TooltipContent>
    </Tooltip>
  )
}
