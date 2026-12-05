import { useLocale } from '@ui/hooks/useLocale'
import { Clock } from 'lucide-react'

import { durationMinutes } from '../match'

export const MatchDuration = ({ startedAt, endedAt }) => {
  const { t } = useLocale()
  const minutes = durationMinutes(startedAt, endedAt)

  if (minutes === null) {
    return null
  }

  return (
    <span className='inline-flex items-center gap-1.5 text-sm text-muted-foreground'>
      <Clock className='size-4' />
      {t('match.duration', { count: minutes })}
    </span>
  )
}
