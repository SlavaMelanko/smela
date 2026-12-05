import { cn } from '@ui/lib/utils'

import { Side } from '../match'

const sideColor = {
  [Side.CT]: 'text-team-ct',
  [Side.T]: 'text-team-t'
}

// CT and T are game terms, the same in every locale
export const TeamHeader = ({ team }) => (
  <div
    className={cn(
      'flex items-center gap-2 font-semibold',
      sideColor[team.side]
    )}
  >
    <span className='text-sm uppercase'>{team.side}</span>
    <span className='text-base font-bold tabular-nums'>{team.score}</span>
  </div>
)
