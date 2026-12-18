import {
  Maps,
  MapsSkeleton,
  periodStart,
  sortMaps,
  toMaps
} from '@ui/components/maps'
import { ErrorState } from '@ui/components/states'
import {
  useTeamLegacyMaps,
  useTeamLegacyWorkshopMaps,
  useTeamMaps,
  useTeamWorkshopMaps
} from '@ui/hooks/useTeam'

const MapsSection = ({ mapsQuery, workshopMaps, period, sort }) => {
  const { data, isPending, isError, error, refetch } = mapsQuery

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isPending) {
    return <MapsSkeleton />
  }

  const maps = toMaps(data, { workshopMaps, since: periodStart(period) })

  return <Maps maps={sortMaps(maps, sort)} />
}

// Workshop titles, covers, and ratings come from a separate Steam request,
// so the list renders without them
export const TeamMapsSection = ({ teamId, queryOptions, period, sort }) => {
  const mapsQuery = useTeamMaps(teamId, queryOptions)
  const { data: workshopMaps } = useTeamWorkshopMaps(teamId, {
    enabled: !!teamId && !!mapsQuery.data
  })

  return (
    <MapsSection
      mapsQuery={mapsQuery}
      workshopMaps={workshopMaps}
      period={period}
      sort={sort}
    />
  )
}

// Plays from the old desktop app. They carry our own rating, so the Steam
// request brings only titles and covers
export const TeamLegacyMapsSection = ({ teamId, period, sort }) => {
  const mapsQuery = useTeamLegacyMaps(teamId)
  const { data: workshopMaps } = useTeamLegacyWorkshopMaps(teamId, {
    enabled: !!teamId && !!mapsQuery.data
  })

  return (
    <MapsSection
      mapsQuery={mapsQuery}
      workshopMaps={workshopMaps}
      period={period}
      sort={sort}
    />
  )
}
