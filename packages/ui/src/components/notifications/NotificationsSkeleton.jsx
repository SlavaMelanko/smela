import {
  Card,
  CardAction,
  CardFooter,
  CardHeader,
  Skeleton
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

const CARD_COUNT = 3

// Mirrors NotificationCard so the list does not jump on load
const NotificationCardSkeleton = () => (
  <Card>
    <CardHeader>
      <div className='flex items-center gap-3'>
        <Skeleton className='size-5 rounded-full' />
        <Skeleton className='h-7 w-48' />
      </div>
      <CardAction>
        <Skeleton className='size-9 rounded-full' />
      </CardAction>
    </CardHeader>
    <div className='flex flex-col gap-2 px-6'>
      <Skeleton className='h-5 w-full' />
      <Skeleton className='h-5 w-2/3' />
    </div>
    <CardFooter>
      <Skeleton className='h-9 w-full' />
    </CardFooter>
  </Card>
)

export const NotificationsSkeleton = () => {
  const { t } = useLocale()

  return (
    <ul aria-busy aria-label={t('loading')} className='flex flex-col gap-4'>
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <li key={index}>
          <NotificationCardSkeleton />
        </li>
      ))}
    </ul>
  )
}
