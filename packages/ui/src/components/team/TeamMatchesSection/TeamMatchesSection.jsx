import { Matches, MatchesSkeleton, toMatches } from '@ui/components/matches'
import { ErrorState } from '@ui/components/states'
import {
  useTeamMatchAvatars,
  useTeamMatches,
  useTeamMatchMaps
} from '@ui/hooks/useTeam'

// Without viewerSteamId no player is marked as the viewer
export const TeamMatchesSection = ({
  teamId,
  viewerSteamId,
  view,
  queryOptions
}) => {
  const { data, isPending, isError, error, refetch } = useTeamMatches(
    teamId,
    queryOptions
  )
  const { data: avatars } = useTeamMatchAvatars(teamId, {
    enabled: !!teamId && !!data
  })
  const { data: workshopMaps } = useTeamMatchMaps(teamId, {
    enabled: !!teamId && !!data
  })

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isPending) {
    return <MatchesSkeleton view={view} />
  }

  return (
    <Matches
      matches={toMatches(data, viewerSteamId, { avatars, workshopMaps })}
      view={view}
    />
  )
}
