import { useLocale } from '@ui/hooks/useLocale'

import { durationMinutes } from '../match'

export const MatchDuration = ({ startedAt, endedAt }) => {
  const { t } = useLocale()
  const minutes = durationMinutes(startedAt, endedAt)

  if (minutes === null) {
    return null
  }

  return (
    <span className='self-end text-sm text-muted-foreground'>
      {t('match.duration', { count: minutes })}
    </span>
  )
}
