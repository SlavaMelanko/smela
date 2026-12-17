import {
  Maps,
  MapsSkeleton,
  periodStart,
  sortMaps,
  toMaps
} from '@ui/components/maps'
import { ErrorState } from '@ui/components/states'
import { useTeamMaps, useTeamWorkshopMaps } from '@ui/hooks/useTeam'

// Workshop titles, covers, and ratings come from a separate Steam request,
// so the list renders without them
export const TeamMapsSection = ({ teamId, queryOptions, period, sort }) => {
  const { data, isPending, isError, error, refetch } = useTeamMaps(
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
    return <MapsSkeleton />
  }

  const maps = toMaps(data, { workshopMaps, since: periodStart(period) })

  return <Maps maps={sortMaps(maps, sort)} />
}
