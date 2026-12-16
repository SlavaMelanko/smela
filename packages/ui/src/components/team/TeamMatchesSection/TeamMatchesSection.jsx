import { Matches, toMatches } from '@ui/components/matches'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import { useTeamMatchAvatars, useTeamMatches } from '@ui/hooks/useTeam'

// Without viewerSteamId no player is marked as the viewer
export const TeamMatchesSection = ({ teamId, viewerSteamId, queryOptions }) => {
  const { data, isPending, isError, error, refetch } = useTeamMatches(
    teamId,
    queryOptions
  )
  const { data: avatars } = useTeamMatchAvatars(teamId, {
    enabled: !!teamId && !!data
  })

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isPending) {
    return <Spinner />
  }

  return <Matches matches={toMatches(data, viewerSteamId, avatars)} />
}
