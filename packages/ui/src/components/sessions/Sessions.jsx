import { EmptyState } from '@ui/components/states'
import { useLocale } from '@ui/hooks/useLocale'

import { SessionCard } from './SessionCard'

export const Sessions = ({
  sessions,
  getMatchLink,
  onAddLink,
  onRemoveLink
}) => {
  const { t } = useLocale()

  if (!sessions.length) {
    return <EmptyState text={t('session.empty')} />
  }

  return (
    <ul className='flex flex-col gap-4'>
      {sessions.map(session => (
        <li key={session.id}>
          <SessionCard
            session={session}
            getMatchLink={getMatchLink}
            onAddLink={onAddLink}
            onRemoveLink={onRemoveLink}
          />
        </li>
      ))}
    </ul>
  )
}
