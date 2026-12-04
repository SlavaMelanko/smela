import { useLocale } from '@ui/hooks/useLocale'

import { formatKda, getOwner } from '../match'
import { StatItem } from './StatItem'

export const MatchPlayerStats = ({ match }) => {
  const { t, formatNumber } = useLocale()
  const owner = getOwner(match)

  if (!owner) {
    return null
  }

  return (
    <div className='flex gap-8'>
      <StatItem label={t('match.kda')} value={formatKda(owner)} />
      <StatItem
        label={t('match.headshotPercent.abbr')}
        value={`${owner.headshotPercent}%`}
      />
      <StatItem
        label={t('match.damage.abbr')}
        value={formatNumber(owner.damage)}
      />
    </div>
  )
}
