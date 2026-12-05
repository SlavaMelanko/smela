import { YouBadge } from '@ui/components/badges'
import { TableCell, TableRow } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'

import { MvpCount } from './MvpCount'
import { PlayerAvatar } from './PlayerAvatar'
import { PlayerName } from './PlayerName'

const StatCell = ({ children }) => (
  <TableCell className='py-1 text-right tabular-nums'>{children}</TableCell>
)

export const PlayerRow = ({ player }) => {
  const { formatNumber } = useLocale()

  return (
    <TableRow className={cn('h-9', player.isOwner && 'bg-muted')}>
      <TableCell className='py-1'>
        <div className='flex items-center gap-2'>
          <PlayerAvatar player={player} />
          <PlayerName player={player} />
          <MvpCount count={player.mvp} />
          {player.isOwner && <YouBadge className='m-0 text-sm' />}
        </div>
      </TableCell>
      <StatCell>{player.kills}</StatCell>
      <StatCell>{player.deaths}</StatCell>
      <StatCell>{player.assists}</StatCell>
      <StatCell>{player.headshotPercent}%</StatCell>
      <StatCell>{formatNumber(player.damage)}</StatCell>
    </TableRow>
  )
}
