import { useLocale } from '@ui/hooks/useLocale'

import { formatKda, getOwner } from '../match'
import { ExpandToggle } from './ExpandToggle'
import { MatchDuration } from './MatchDuration'
import { StatItem } from './StatItem'

// Row click is a mouse shortcut for the toggle button, so it skips text
// selection and clicks the button already handles
const isRowClick = event =>
  !window.getSelection()?.toString() && !event.target.closest('button')

export const MatchPlayerStats = ({ match, onToggle }) => {
  const { t, formatNumber } = useLocale()
  const owner = getOwner(match)

  if (!owner) {
    return null
  }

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
      <div className='flex items-center gap-4'>
        <MatchDuration startedAt={match.startedAt} endedAt={match.endedAt} />
        <ExpandToggle />
      </div>
    </div>
  )
}
