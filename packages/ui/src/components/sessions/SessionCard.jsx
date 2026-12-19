import { MatchHeader } from '@ui/components/matches'
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  Separator
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { RouterLink } from '@ui/hooks/useRouter'
import { ArrowUpRight, Plus } from 'lucide-react'

import { SessionLinks } from './SessionLinks'
import { useSessionDate } from './useSessionDate'

const OpenMatchLink = ({ match, to }) => {
  const { t } = useLocale()

  return (
    <RouterLink
      to={to}
      aria-label={t('session.openMatch', { map: match.map.name })}
      title={t('session.openMatch', { map: match.map.name })}
      className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
    >
      <ArrowUpRight />
    </RouterLink>
  )
}

export const SessionCard = ({
  session,
  getMatchLink,
  onAddLink,
  onRemoveLink
}) => {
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
                <MatchHeader
                  match={match}
                  action={
                    getMatchLink && (
                      <OpenMatchLink match={match} to={getMatchLink(match)} />
                    )
                  }
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}
