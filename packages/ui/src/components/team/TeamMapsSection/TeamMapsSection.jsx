import { Maps, MapsSkeleton, toMaps } from '@ui/components/maps'
import { ErrorState } from '@ui/components/states'
import { useTeamLegacyMaps, useTeamMaps } from '@ui/hooks/useTeam'

const MapsSection = ({ mapsQuery, filter }) => {
  const { data, isPending, isPlaceholderData, isError, error, refetch } =
    mapsQuery

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  // An empty previous list would name the new filter before its maps load
  if (isPending || (isPlaceholderData && !data.maps.length)) {
    return <MapsSkeleton />
  }

  return (
    <Maps maps={toMaps(data)} search={filter?.search} period={filter?.period} />
  )
}

// The filter holds the search, period, and sort, which the API applies
export const TeamMapsSection = ({ teamId, queryOptions, filter }) => (
  <MapsSection
    mapsQuery={useTeamMaps(teamId, filter, queryOptions)}
    filter={filter}
  />
)

// Plays from the old desktop app, with our own rating
export const TeamLegacyMapsSection = ({ teamId, filter }) => (
  <MapsSection mapsQuery={useTeamLegacyMaps(teamId, filter)} filter={filter} />
)
