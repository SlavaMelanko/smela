import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

import { PlayerRow } from './PlayerRow'
import { TeamHeader } from './TeamHeader'

const statColumns = ['kills', 'deaths', 'assists', 'headshotPercent', 'damage']

export const TeamScoreboard = ({ team }) => {
  const { t } = useLocale()

  return (
    <div className='flex flex-col gap-2'>
      <TeamHeader team={team} />
      <Table className='text-sm'>
        <TableHeader>
          <TableRow className='h-9'>
            <TableHead className='h-9 w-full text-muted-foreground'>
              {t('match.player')}
            </TableHead>
            {statColumns.map(column => (
              <TableHead
                key={column}
                className='h-9 min-w-12 text-right text-muted-foreground'
              >
                <abbr
                  title={t(`match.${column}.label`)}
                  className='no-underline'
                >
                  {t(`match.${column}.abbr`)}
                </abbr>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {team.players.map(player => (
            <PlayerRow key={player.accountId || player.name} player={player} />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
