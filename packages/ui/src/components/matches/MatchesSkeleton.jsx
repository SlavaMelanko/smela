import { Card, Separator, Skeleton } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

const CARD_COUNT = 3
const STAT_COUNT = 3

// Mirrors the collapsed MatchCard layout so the feed does not jump on load
const MatchCardSkeleton = ({ withPersonalStats }) => (
  <Card className='gap-4'>
    <div className='grid grid-cols-[1fr_auto_1fr] items-center gap-3'>
      <div className='flex items-center gap-3'>
        <Skeleton className='aspect-16/10 h-12 shrink-0' />
        <Skeleton className='h-5 w-28' />
      </div>
      <Skeleton className='h-7 w-14' />
      <Skeleton className='h-4 w-20 justify-self-end' />
    </div>
    <Separator />
    <div className='flex items-center justify-between gap-4'>
      {withPersonalStats && (
        <div className='flex gap-8'>
          {Array.from({ length: STAT_COUNT }, (_, index) => (
            <Skeleton key={index} className='h-6 w-20' />
          ))}
        </div>
      )}
      <div className='ml-auto flex items-center gap-4'>
        <Skeleton className='h-5 w-16' />
        <Skeleton className='size-7' />
      </div>
    </div>
  </Card>
)

export const MatchesSkeleton = ({ withPersonalStats = true }) => {
  const { t } = useLocale()

  return (
    <ul aria-busy aria-label={t('loading')} className='flex flex-col gap-4'>
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <li key={index}>
          <MatchCardSkeleton withPersonalStats={withPersonalStats} />
        </li>
      ))}
    </ul>
  )
}
