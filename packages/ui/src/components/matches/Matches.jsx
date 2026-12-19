import { EmptyState } from '@ui/components/states'
import { useLocale } from '@ui/hooks/useLocale'
import { useEffect } from 'react'

import { matchElementId } from './match'
import { MatchCard } from './MatchCard'

// The focused match, e.g. opened from a session, is scrolled to, expanded and
// highlighted. The feed only renders once loaded, so the card is there
export const Matches = ({ matches, view, focusedMatchId }) => {
  const { t } = useLocale()

  useEffect(() => {
    if (!focusedMatchId) {
      return
    }

    document
      .getElementById(matchElementId(focusedMatchId))
      ?.scrollIntoView({ block: 'center' })
  }, [focusedMatchId])

  if (!matches.length) {
    return <EmptyState text={t('match.empty')} />
  }

  return (
    <ul className='flex flex-col gap-4'>
      {matches.map(match => {
        const isFocused = match.id === focusedMatchId

        return (
          <li key={match.id} id={matchElementId(match.id)}>
            <MatchCard
              match={match}
              view={view}
              defaultOpen={isFocused}
              highlighted={isFocused}
            />
          </li>
        )
      })}
    </ul>
  )
}
