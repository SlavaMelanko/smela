import {
  MapPeriod,
  MapPeriodDropdown,
  MapSort,
  MapSortDropdown
} from '@ui/components/maps'
import { PageContent } from '@ui/components/PageContent'
import { TeamMapsSection } from '@ui/components/team'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { userTeamQueryOptions } from '@ui/hooks/useTeam'
import { useState } from 'react'

export const MapsPage = () => {
  const { team } = useCurrentUser()
  const [period, setPeriod] = useState(MapPeriod.Quarter)
  const [sort, setSort] = useState(MapSort.Recent)

  return (
    <PageContent className='mx-auto w-full max-w-5xl'>
      <div className='flex justify-end gap-2'>
        <MapPeriodDropdown value={period} onChange={setPeriod} />
        <MapSortDropdown value={sort} onChange={setSort} />
      </div>
      <TeamMapsSection
        teamId={team?.id}
        queryOptions={userTeamQueryOptions}
        period={period}
        sort={sort}
      />
    </PageContent>
  )
}
