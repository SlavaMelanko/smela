import { Maps, MapsSkeleton, toMaps } from '@ui/components/maps'
import { ErrorState } from '@ui/components/states'
import { useTeamMatches, useTeamMatchMaps } from '@ui/hooks/useTeam'

// Maps come from the team match feed, so no extra request is needed
export const TeamMapsSection = ({ teamId, queryOptions }) => {
  const { data, isPending, isError, error, refetch } = useTeamMatches(
    teamId,
    queryOptions
  )
  const { data: workshopMaps } = useTeamMatchMaps(teamId, {
    enabled: !!teamId && !!data
  })

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isPending) {
    return <MapsSkeleton />
  }

  return <Maps maps={toMaps(data, { workshopMaps })} />
}
