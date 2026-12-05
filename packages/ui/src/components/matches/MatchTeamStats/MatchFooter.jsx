import { Button } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { ChartColumn, Server } from 'lucide-react'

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
    </div>
    <AdvancedStatsButton />
  </div>
)
