import { OptionsDropdown } from '@ui/components/OptionsDropdown'
import { useLocale } from '@ui/hooks/useLocale'
import { ArrowDownWideNarrow } from 'lucide-react'

import { MapSort } from './map'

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
