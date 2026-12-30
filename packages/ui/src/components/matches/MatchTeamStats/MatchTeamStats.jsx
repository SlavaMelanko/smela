import { MatchDuration } from './MatchDuration'
import { TeamScoreboard } from './TeamScoreboard'

export const MatchTeamStats = ({ match }) => (
  <div className='flex flex-col gap-6'>
    {match.teams.map(team => (
      <TeamScoreboard key={team.side} team={team} />
    ))}
    <MatchDuration startedAt={match.startedAt} endedAt={match.endedAt} />
  </div>
)
