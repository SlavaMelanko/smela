import { Separator } from '@ui/components/ui'

import { MatchHeader } from './MatchHeader'
import { MatchPlayerStats } from './MatchPlayerStats'
import { MatchTeamStats } from './MatchTeamStats'

export const MatchDetails = ({ match }) => (
  <div className='flex flex-col gap-4'>
    <MatchHeader match={match} />
    <Separator />
    <MatchPlayerStats match={match} />
    <Separator />
    <MatchTeamStats match={match} />
  </div>
)
