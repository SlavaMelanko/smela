import { EmptyState } from '@ui/components/states'
import { useLocale } from '@ui/hooks/useLocale'

import { MatchCard } from './MatchCard'

export const Matches = ({ matches, view, search }) => {
  const { t } = useLocale()

  if (!matches.length) {
    const text = search ? t('match.notFound', { search }) : t('match.empty')

    return <EmptyState text={text} />
  }

  return (
    <ul className='flex flex-col gap-4'>
      {matches.map(match => (
        <li key={match.id}>
          <MatchCard match={match} view={view} />
        </li>
      ))}
    </ul>
  )
}
