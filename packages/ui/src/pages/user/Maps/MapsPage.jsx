import {
  MapPeriod,
  MapPeriodDropdown,
  MapSort,
  MapSortDropdown
} from '@ui/components/maps'
import { PageContent } from '@ui/components/PageContent'
import { TeamLegacyMapsSection, TeamMapsSection } from '@ui/components/team'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { userTeamQueryOptions } from '@ui/hooks/useTeam'
import { useState } from 'react'

const MapsPage = ({ Section, defaultPeriod }) => {
  const { team } = useCurrentUser()
  const [period, setPeriod] = useState(defaultPeriod)
  const [sort, setSort] = useState(MapSort.Recent)

  return (
    <PageContent className='mx-auto w-full max-w-5xl'>
      <div className='flex justify-end gap-2'>
        <MapPeriodDropdown value={period} onChange={setPeriod} />
        <MapSortDropdown value={sort} onChange={setSort} />
      </div>
      <Section
        teamId={team?.id}
        queryOptions={userTeamQueryOptions}
        period={period}
        sort={sort}
      />
    </PageContent>
  )
}

export const MapsHistoryPage = () => (
  <MapsPage Section={TeamMapsSection} defaultPeriod={MapPeriod.Quarter} />
)

// The legacy history has ended, so a recent period would hide most of it
export const MapsLegacyPage = () => (
  <MapsPage Section={TeamLegacyMapsSection} defaultPeriod={MapPeriod.All} />
)
