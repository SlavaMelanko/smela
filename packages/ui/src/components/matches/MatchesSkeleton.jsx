import { Card, Separator, Skeleton } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

import { MatchCardView } from './match'

const CARD_COUNT = 3
const STAT_COUNT = 3

const ToggleSkeleton = () => <Skeleton className='size-7' />

const HeaderSkeleton = ({ withToggle }) => (
  <div className='grid grid-cols-[1fr_auto_1fr] items-center gap-3'>
    <div className='flex items-center gap-3'>
      <Skeleton className='aspect-16/10 h-12 shrink-0' />
      <Skeleton className='h-5 w-28' />
    </div>
    <Skeleton className='h-7 w-14' />
    <div className='flex items-center gap-4 justify-self-end'>
      <Skeleton className='h-4 w-20' />
      {withToggle && <ToggleSkeleton />}
    </div>
  </div>
)

const PlayerStatsSkeleton = ({ withToggle }) => (
  <div className='flex items-center justify-between gap-4'>
    <div className='flex gap-8'>
      {Array.from({ length: STAT_COUNT }, (_, index) => (
        <Skeleton key={index} className='h-6 w-20' />
      ))}
    </div>
    <div className='ml-auto flex items-center gap-4'>
      <Skeleton className='h-5 w-16' />
      {withToggle && <ToggleSkeleton />}
    </div>
  </div>
)

// Mirrors the collapsed MatchCard layout so the feed does not jump on load
const MatchCardSkeleton = ({ view }) => {
  if (view === MatchCardView.Minimal) {
    return (
      <Card>
        <HeaderSkeleton withToggle />
      </Card>
    )
  }

  return (
    <Card className='gap-4'>
      <HeaderSkeleton />
      <Separator />
      <PlayerStatsSkeleton withToggle={view === MatchCardView.Personal} />
    </Card>
  )
}

// Mirrors MatchDetails, with one block per team scoreboard
export const MatchDetailsSkeleton = () => {
  const { t } = useLocale()

  return (
    <div aria-busy aria-label={t('loading')} className='flex flex-col gap-4'>
      <HeaderSkeleton />
      <Separator />
      <PlayerStatsSkeleton />
      <Separator />
      <Skeleton className='h-64' />
      <Skeleton className='h-64' />
    </div>
  )
}

export const MatchesSkeleton = ({ view = MatchCardView.Personal }) => {
  const { t } = useLocale()

  return (
    <ul aria-busy aria-label={t('loading')} className='flex flex-col gap-4'>
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <li key={index}>
          <MatchCardSkeleton view={view} />
        </li>
      ))}
    </ul>
  )
}
