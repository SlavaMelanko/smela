import { EmptyState } from '@ui/components/states'
import { useLocale } from '@ui/hooks/useLocale'

import { MatchCard } from './MatchCard'

export const Matches = ({ matches, withPersonalStats }) => {
  const { t } = useLocale()

  if (!matches.length) {
    return <EmptyState text={t('match.empty')} />
  }

  return (
    <ul className='flex flex-col gap-4'>
      {matches.map(match => (
        <li key={match.id}>
          <MatchCard match={match} withPersonalStats={withPersonalStats} />
        </li>
      ))}
    </ul>
  )
}
