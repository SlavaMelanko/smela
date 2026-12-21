import { Matches, MatchesSkeleton, toMatches } from '@ui/components/matches'
import { ErrorState } from '@ui/components/states'
import { useTeamMatchAvatars, useTeamMatches } from '@ui/hooks/useTeam'

// Without viewerSteamId no player is marked as the viewer. The filter holds
// the map search, which the API applies
export const TeamMatchesSection = ({
  teamId,
  viewerSteamId,
  view,
  filter,
  queryOptions
}) => {
  const { data, isPending, isPlaceholderData, isError, error, refetch } =
    useTeamMatches(teamId, filter, queryOptions)
  const { data: avatars } = useTeamMatchAvatars(teamId, {
    enabled: !!teamId && !!data
  })

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  // An empty previous feed would name the new search before its matches load
  if (isPending || (isPlaceholderData && !data.matches.length)) {
    return <MatchesSkeleton view={view} />
  }

  return (
    <Matches
      matches={toMatches(data, viewerSteamId, { avatars })}
      view={view}
      search={filter?.search}
    />
  )
}
