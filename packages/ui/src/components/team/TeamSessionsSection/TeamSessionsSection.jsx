import { Sessions, SessionsSkeleton, toSessions } from '@ui/components/sessions'
import { ErrorState } from '@ui/components/states'
import { useTeamSessions, useTeamWorkshopMaps } from '@ui/hooks/useTeam'

import { ManagedSessions } from './ManagedSessions'

// Everyone with team access sees the sessions. Links and creating sessions
// from older matches are admin-only, so canManage comes from the admin app.
// getMatchLink points each match at the feed that holds it, which differs per app
export const TeamSessionsSection = ({
  teamId,
  queryOptions,
  getMatchLink,
  canManage = false
}) => {
  const { data, isPending, isError, error, refetch } = useTeamSessions(
    teamId,
    queryOptions
  )
  const { data: workshopMaps } = useTeamWorkshopMaps(teamId, {
    enabled: !!teamId && !!data
  })

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isPending) {
    return <SessionsSkeleton />
  }

  const sessions = toSessions(data, { workshopMaps })

  if (!canManage) {
    return <Sessions sessions={sessions} getMatchLink={getMatchLink} />
  }

  return (
    <ManagedSessions
      teamId={teamId}
      sessions={sessions}
      getMatchLink={getMatchLink}
      unassignedMatchCount={data.unassignedMatchCount}
    />
  )
}
