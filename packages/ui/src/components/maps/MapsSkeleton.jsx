import { Card, Skeleton } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

import { MapGrid } from './MapGrid'

const CARD_COUNT = 3

// Mirrors MapCard so the grid does not jump on load
const MapCardSkeleton = () => (
  <Card className='gap-0 p-0'>
    <Skeleton className='aspect-video rounded-none' />
    <div className='p-4'>
      <Skeleton className='h-7 w-32' />
    </div>
  </Card>
)

export const MapsSkeleton = () => {
  const { t } = useLocale()

  return (
    <MapGrid aria-busy aria-label={t('loading')}>
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <li key={index}>
          <MapCardSkeleton />
        </li>
      ))}
    </MapGrid>
  )
}
