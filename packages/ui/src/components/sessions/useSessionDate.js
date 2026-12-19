import { useLocale } from '@ui/hooks/useLocale'
import { datePreset } from '@ui/lib/format'

// Session dates are UTC days, so they are shown in UTC to keep the same day
const sessionDateFormat = { ...datePreset.full, timeZone: 'UTC' }

export const useSessionDate = () => {
  const { formatDate } = useLocale()

  return date => formatDate(date, sessionDateFormat)
}
