import { Maps, MapsSkeleton, toMaps } from '@ui/components/maps'
import { ErrorState } from '@ui/components/states'
import { useTeamLegacyMaps, useTeamMaps } from '@ui/hooks/useTeam'

const MapsSection = ({ mapsQuery }) => {
  const { data, isPending, isError, error, refetch } = mapsQuery

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isPending) {
    return <MapsSkeleton />
  }

  return <Maps maps={toMaps(data)} />
}

// The filter holds the search, period, and sort, which the API applies
export const TeamMapsSection = ({ teamId, queryOptions, filter }) => (
  <MapsSection mapsQuery={useTeamMaps(teamId, filter, queryOptions)} />
)

// Plays from the old desktop app, with our own rating
export const TeamLegacyMapsSection = ({ teamId, filter }) => (
  <MapsSection mapsQuery={useTeamLegacyMaps(teamId, filter)} />
)
