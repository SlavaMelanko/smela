import { useLocale } from '@ui/hooks/useLocale'

import { formatKda, getOwner } from '../match'
import { MatchDuration } from './MatchDuration'
import { StatItem } from './StatItem'

// The viewer has no row in this match, or no connected Steam account
const NO_VALUE = '-'

export const MatchPlayerStats = ({ match, action }) => {
  const { t, formatNumber } = useLocale()
  const owner = getOwner(match)

  return (
    <div className='flex flex-wrap items-center justify-between gap-4'>
      <div className='flex flex-wrap gap-8'>
        <StatItem
          label={t('match.kda')}
          value={owner ? formatKda(owner) : NO_VALUE}
        />
        <StatItem
          label={t('match.headshotPercent.abbr')}
          value={owner ? `${owner.headshotPercent}%` : NO_VALUE}
        />
        <StatItem
          label={t('match.damage.abbr')}
          value={owner ? formatNumber(owner.damage) : NO_VALUE}
        />
      </div>
      <div className='ml-auto flex items-center gap-4'>
        <MatchDuration startedAt={match.startedAt} endedAt={match.endedAt} />
        {action}
      </div>
    </div>
  )
}
