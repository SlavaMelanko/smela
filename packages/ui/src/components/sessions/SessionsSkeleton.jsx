import { Card, Separator, Skeleton } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

const CARD_COUNT = 3
const MATCH_COUNT = 2

const SessionCardSkeleton = () => (
  <Card className='gap-4'>
    <div className='flex items-center gap-3'>
      <Skeleton className='h-6 w-56' />
      <Skeleton className='h-5 w-20' />
    </div>
    <Skeleton className='h-7 w-40' />
    <Separator />
    {Array.from({ length: MATCH_COUNT }, (_, index) => (
      <div key={index} className='flex items-center gap-3'>
        <Skeleton className='aspect-16/10 h-12 shrink-0' />
        <Skeleton className='h-5 w-28' />
      </div>
    ))}
  </Card>
)

export const SessionsSkeleton = () => {
  const { t } = useLocale()

  return (
    <ul aria-busy aria-label={t('loading')} className='flex flex-col gap-4'>
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <li key={index}>
          <SessionCardSkeleton />
        </li>
      ))}
    </ul>
  )
}
