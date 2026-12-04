import { Button } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { ChartColumn, Clock, Server } from 'lucide-react'

import { durationMinutes } from '../match'

const FooterItem = ({ icon: Icon, children }) => (
  <span className='inline-flex items-center gap-1.5'>
    <Icon className='size-4' />
    {children}
  </span>
)

const ServerInfo = ({ server }) => {
  const { t } = useLocale()

  return (
    <span title={t('match.server')}>
      <FooterItem icon={Server}>{server.address ?? server.name}</FooterItem>
    </span>
  )
}

const MatchDuration = ({ startedAt, endedAt }) => {
  const { t } = useLocale()
  const minutes = durationMinutes(startedAt, endedAt)

  if (minutes === null) {
    return null
  }

  return (
    <FooterItem icon={Clock}>
      {t('match.duration', { count: minutes })}
    </FooterItem>
  )
}

// MatchAdvancedStats comes later, so the button has no action yet
const AdvancedStatsButton = () => {
  const { t } = useLocale()

  return (
    <Button variant='outline' size='sm'>
      <ChartColumn />
      {t('match.advancedStats')}
    </Button>
  )
}

export const MatchFooter = ({ match }) => (
  <div className='flex flex-wrap items-center justify-between gap-3'>
    <div className='flex flex-wrap items-center gap-4 text-sm text-muted-foreground'>
      <ServerInfo server={match.server} />
      <MatchDuration startedAt={match.startedAt} endedAt={match.endedAt} />
    </div>
    <AdvancedStatsButton />
  </div>
)
