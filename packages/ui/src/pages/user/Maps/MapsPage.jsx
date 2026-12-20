import { useDebouncedValue } from '@tanstack/react-pacer'
import { SearchInput } from '@ui/components/inputs'
import { MapPeriodDropdown, MapSortDropdown } from '@ui/components/maps'
import { PageContent } from '@ui/components/PageContent'
import { TeamLegacyMapsSection, TeamMapsSection } from '@ui/components/team'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useLocale } from '@ui/hooks/useLocale'
import { userTeamQueryOptions } from '@ui/hooks/useTeam'
import { MapPeriod, MapSort } from '@ui/lib/types'
import { useState } from 'react'

const MapsPage = ({ Section, defaultPeriod }) => {
  const { t } = useLocale()
  const { team } = useCurrentUser()
  const [search, setSearch] = useState('')
  const [debouncedSearch] = useDebouncedValue(search, { wait: 500 })
  const [period, setPeriod] = useState(defaultPeriod)
  const [sort, setSort] = useState(MapSort.Recent)

  // An empty search is left out, so it shares a cached list with no search
  const filter = { search: debouncedSearch.trim() || undefined, period, sort }

  return (
    <PageContent className='mx-auto w-full max-w-5xl'>
      <div className='flex flex-wrap gap-2'>
        <SearchInput
          className='min-w-48 flex-1'
          placeholder={t('searchBy.maps')}
          value={search}
          onChange={setSearch}
        />
        <MapPeriodDropdown value={period} onChange={setPeriod} />
        <MapSortDropdown value={sort} onChange={setSort} />
      </div>
      <Section
        teamId={team?.id}
        queryOptions={userTeamQueryOptions}
        filter={filter}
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
