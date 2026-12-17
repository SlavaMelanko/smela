import { MapSort, MapSortDropdown } from '@ui/components/maps'
import { PageContent } from '@ui/components/PageContent'
import { TeamMapsSection } from '@ui/components/team'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { userTeamQueryOptions } from '@ui/hooks/useTeam'
import { useState } from 'react'

export const MapsPage = () => {
  const { team } = useCurrentUser()
  const [sort, setSort] = useState(MapSort.Recent)

  return (
    <PageContent className='mx-auto w-full max-w-5xl'>
      <MapSortDropdown className='self-end' value={sort} onChange={setSort} />
      <TeamMapsSection teamId={team?.id} queryOptions={userTeamQueryOptions} />
    </PageContent>
  )
}
