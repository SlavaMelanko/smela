import { OptionsDropdown } from '@ui/components/OptionsDropdown'
import { useLocale } from '@ui/hooks/useLocale'
import { MapSort } from '@ui/lib/types'
import { ArrowDownWideNarrow } from 'lucide-react'

export const MapSortDropdown = ({ className, value, onChange }) => {
  const { t } = useLocale()

  return (
    <OptionsDropdown
      className={className}
      icon={ArrowDownWideNarrow}
      label={t(`map.sort.${value}`)}
      options={Object.values(MapSort).map(sort => ({
        value: sort,
        label: t(`map.sort.${sort}`)
      }))}
      value={value}
      onChange={onChange}
    />
  )
}
