import { MatchDialog } from '@ui/components/dialogs'
import { Maps, MapsSkeleton, toMaps } from '@ui/components/maps'
import { ErrorState } from '@ui/components/states'
import { useModal } from '@ui/hooks/useModal'
import { useTeamLegacyMaps, useTeamMaps } from '@ui/hooks/useTeam'

const MapsSection = ({ mapsQuery, filter, onOpenMatch }) => {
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
    <Maps
      maps={toMaps(data)}
      search={filter?.search}
      period={filter?.period}
      onOpenMatch={onOpenMatch}
    />
  )
}

// The filter holds the search, period, and sort, which the API applies
export const TeamMapsSection = ({ teamId, queryOptions, filter }) => {
  const { openModal } = useModal()

  const openMatch = matchId => {
    const close = openModal({
      size: 'lg',
      children: (
        <MatchDialog
          teamId={teamId}
          matchId={matchId}
          onClose={() => close()}
        />
      )
    })
  }

  return (
    <MapsSection
      mapsQuery={useTeamMaps(teamId, filter, queryOptions)}
      filter={filter}
      onOpenMatch={openMatch}
    />
  )
}

// Plays from the old desktop app, with our own rating
export const TeamLegacyMapsSection = ({ teamId, filter }) => (
  <MapsSection mapsQuery={useTeamLegacyMaps(teamId, filter)} filter={filter} />
)
