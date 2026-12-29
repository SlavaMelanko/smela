import { useLocale } from '@ui/hooks/useLocale'
import { datePreset, parseDate, timeSince } from '@ui/lib/format'

const getTranslationKey = date => {
  const { seconds, minutes, hours, days } = timeSince(date)

  if (seconds < 60) {
    return { key: 'timeAgo.justNow' }
  }

  if (minutes < 60) {
    return { key: 'timeAgo.minute', count: minutes }
  }

  if (hours < 24) {
    return { key: 'timeAgo.hour', count: hours }
  }

  if (days === 1) {
    return { key: 'timeAgo.yesterday' }
  }

  if (days < 7) {
    return { key: 'timeAgo.day', count: days }
  }

  if (days < 30) {
    return { key: 'timeAgo.week', count: Math.floor(days / 7) }
  }

  return {}
}

export const TimeAgoBadge = ({ date, className }) => {
  const { t, formatDate } = useLocale()

  if (!date) {
    return null
  }

  const { key, count } = getTranslationKey(date)
  const label = key ? t(key, { count }) : formatDate(date)

  return (
    <time
      dateTime={parseDate(date).toISOString()}
      title={formatDate(date, datePreset.full)}
      className={className}
    >
      {label}
    </time>
  )
}
