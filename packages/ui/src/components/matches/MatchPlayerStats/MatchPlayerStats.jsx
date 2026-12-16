import { useLocale } from '@ui/hooks/useLocale'

import { formatKda, getOwner } from '../match'
import { ExpandToggle } from './ExpandToggle'
import { MatchDuration } from './MatchDuration'
import { StatItem } from './StatItem'

// The viewer has no row in this match, or no connected Steam account
const NO_VALUE = '-'

// Row click is a mouse shortcut for the toggle button, so it skips text
// selection and clicks the button already handles
const isRowClick = event =>
  !window.getSelection()?.toString() && !event.target.closest('button')

export const MatchPlayerStats = ({ match, withPersonalStats, onToggle }) => {
  const { t, formatNumber } = useLocale()
  const owner = getOwner(match)

  const handleClick = event => {
    if (isRowClick(event)) {
      onToggle()
    }
  }

  return (
    <div
      onClick={handleClick}
      className='group/stats flex cursor-pointer flex-wrap items-center justify-between gap-4'
    >
      {withPersonalStats && (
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
      )}
      <div className='ml-auto flex items-center gap-4'>
        <MatchDuration startedAt={match.startedAt} endedAt={match.endedAt} />
        <ExpandToggle />
      </div>
    </div>
  )
}
