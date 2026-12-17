import { EmptyState } from '@ui/components/states'
import { useLocale } from '@ui/hooks/useLocale'

import { MapCard } from './MapCard'
import { MapGrid } from './MapGrid'

export const Maps = ({ maps }) => {
  const { t } = useLocale()

  if (!maps.length) {
    return <EmptyState text={t('map.empty')} />
  }

  return (
    <MapGrid>
      {maps.map(map => (
        <li key={map.key}>
          <MapCard map={map} />
        </li>
      ))}
    </MapGrid>
  )
}
