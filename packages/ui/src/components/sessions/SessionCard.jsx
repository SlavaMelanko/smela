import { MatchHeader } from '@ui/components/matches'
import { Badge, Button, Card, Separator } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { Plus } from 'lucide-react'

import { SessionLinks } from './SessionLinks'
import { useSessionDate } from './useSessionDate'

export const SessionCard = ({ session, onAddLink, onRemoveLink }) => {
  const { t } = useLocale()
  const formatSessionDate = useSessionDate()

  return (
    <Card className='gap-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex min-w-0 items-center gap-3'>
          <h2 className='truncate text-lg font-semibold'>
            {formatSessionDate(session.date)}
          </h2>
          <Badge variant='secondary'>
            {t('session.matches', { count: session.matches.length })}
          </Badge>
        </div>
        {onAddLink && (
          <Button
            variant='outline'
            size='sm'
            onClick={() => onAddLink(session)}
          >
            <Plus />
            {t('sessionLink.add.title')}
          </Button>
        )}
      </div>
      <SessionLinks
        links={session.links}
        onRemove={onRemoveLink && (link => onRemoveLink(session, link))}
      />
      {session.matches.length > 0 && (
        <>
          <Separator />
          <ul className='flex flex-col gap-3'>
            {session.matches.map(match => (
              <li key={match.id}>
                <MatchHeader match={match} />
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}
