import {
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverTrigger
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'
import { ChartNoAxesColumn } from 'lucide-react'

const PlayItem = ({ play, date, onOpenMatch }) => {
  const { t } = useLocale()

  return (
    <li className='flex min-h-6 items-center justify-between gap-2 first:font-medium'>
      {date}
      {play.matchId && onOpenMatch && (
        <PopoverClose
          aria-label={t('match.openStats', { date })}
          onClick={() => onOpenMatch(play.matchId)}
          className='flex size-6 cursor-pointer items-center justify-center rounded-sm outline-none hover:bg-background/15 focus-visible:ring-1 focus-visible:ring-background pointer-coarse:size-9'
        >
          <ChartNoAxesColumn className='size-3.5' />
        </PopoverClose>
      )}
    </li>
  )
}

// Shows how many matches the team played on a map. Hover or tap lists the
// dates, newest first. Legacy plays have no match, so they have no stats to open
export const MapPlays = ({ plays, onOpenMatch, className }) => {
  const { t, formatDate, formatTime } = useLocale()

  const label = t('map.matches', { count: plays.length })

  if (!plays.length) {
    return <span className={className}>{label}</span>
  }

  const dates = plays.map(play => formatDate(play.playedAt))

  // Matches of the same day also show the time, to tell them apart
  const toPlayDate = (play, index) => {
    const date = dates[index]
    const isSharedDay = dates.indexOf(date) !== dates.lastIndexOf(date)

    return isSharedDay ? `${date}, ${formatTime(play.playedAt)}` : date
  }

  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={0}
        className={cn('cursor-pointer', className)}
      >
        {label}
      </PopoverTrigger>
      <PopoverContent
        side='top'
        aria-label={label}
        className='w-fit bg-foreground p-0 text-xs text-background'
      >
        <ul className='relative z-10 max-h-48 overflow-y-auto overscroll-contain px-3 py-1.5'>
          {plays.map((play, index) => (
            <PlayItem
              key={play.matchId ?? play.playedAt}
              play={play}
              date={toPlayDate(play, index)}
              onOpenMatch={onOpenMatch}
            />
          ))}
        </ul>
        <PopoverArrow className='bg-foreground' />
      </PopoverContent>
    </Popover>
  )
}
