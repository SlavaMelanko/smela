import { useLocale } from '@ui/hooks/useLocale'

import { formatKda, getOwner } from '../match'
import { MatchDuration } from './MatchDuration'
import { StatItem } from './StatItem'

export const MatchPlayerStats = ({ match }) => {
  const { t, formatNumber } = useLocale()
  const owner = getOwner(match)

  if (!owner) {
    return null
  }

  return (
    <div className='flex flex-wrap items-center justify-between gap-4'>
      <div className='flex flex-wrap gap-8'>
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
      <MatchDuration startedAt={match.startedAt} endedAt={match.endedAt} />
    </div>
  )
}
