import { Matches, MatchesSkeleton, toMatches } from '@ui/components/matches'
import { ErrorState } from '@ui/components/states'
import {
  useTeamMatchAvatars,
  useTeamMatches,
  useTeamMatchMapImages
} from '@ui/hooks/useTeam'

// Without viewerSteamId no player is marked as the viewer. Personal stats are
// off for viewers who never play in the team, such as admins
export const TeamMatchesSection = ({
  teamId,
  viewerSteamId,
  withPersonalStats,
  queryOptions
}) => {
  const { data, isPending, isError, error, refetch } = useTeamMatches(
    teamId,
    queryOptions
  )
  const { data: avatars } = useTeamMatchAvatars(teamId, {
    enabled: !!teamId && !!data
  })
  const { data: mapImages } = useTeamMatchMapImages(teamId, {
    enabled: !!teamId && !!data
  })

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isPending) {
    return <MatchesSkeleton withPersonalStats={withPersonalStats} />
  }

  return (
    <Matches
      matches={toMatches(data, viewerSteamId, { avatars, mapImages })}
      withPersonalStats={withPersonalStats}
    />
  )
}
