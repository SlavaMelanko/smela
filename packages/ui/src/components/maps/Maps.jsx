import { EmptyState } from '@ui/components/states'
import { useLocale } from '@ui/hooks/useLocale'
import { MapPeriod } from '@ui/lib/types'

import { MapCard } from './MapCard'
import { MapGrid } from './MapGrid'

export const Maps = ({ maps, search, period, onOpenMatch }) => {
  const { t } = useLocale()

  const emptyText = () => {
    if (search) {
      return t('map.notFound', { search })
    }

    return period && period !== MapPeriod.All
      ? t('map.emptyPeriod')
      : t('map.empty')
  }

  if (!maps.length) {
    return <EmptyState text={emptyText()} />
  }

  return (
    <MapGrid>
      {maps.map(map => (
        <li key={map.key}>
          <MapCard map={map} onOpenMatch={onOpenMatch} />
        </li>
      ))}
    </MapGrid>
  )
}
