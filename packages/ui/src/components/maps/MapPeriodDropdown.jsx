import { OptionsDropdown } from '@ui/components/OptionsDropdown'
import { useLocale } from '@ui/hooks/useLocale'
import { MapPeriod } from '@ui/lib/types'
import { CalendarRange } from 'lucide-react'

export const MapPeriodDropdown = ({ className, value, onChange }) => {
  const { t } = useLocale()

  return (
    <OptionsDropdown
      className={className}
      icon={CalendarRange}
      label={t(`map.period.${value}`)}
      options={Object.values(MapPeriod).map(period => ({
        value: period,
        label: t(`map.period.${period}`)
      }))}
      value={value}
      onChange={onChange}
    />
  )
}
