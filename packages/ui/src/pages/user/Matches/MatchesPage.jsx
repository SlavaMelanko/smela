import { useDebouncedValue } from '@tanstack/react-pacer'
import { SearchInput } from '@ui/components/inputs'
import {
  MatchCardViewDropdown,
  MatchesSkeleton,
  useMatchCardView
} from '@ui/components/matches'
import { PageContent } from '@ui/components/PageContent'
import { SteamConnectCard } from '@ui/components/profile'
import { TeamMatchesSection } from '@ui/components/team'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useConnectSteamFlow } from '@ui/hooks/useConnectSteamFlow'
import { useLocale } from '@ui/hooks/useLocale'
import { useSteamAccount } from '@ui/hooks/useSteam'
import { useSteamToast } from '@ui/hooks/useSteamToast'
import { userTeamQueryOptions } from '@ui/hooks/useTeam'
import { useToast } from '@ui/hooks/useToast'
import { SteamReturnPage } from '@ui/lib/types'
import {
  loadSteamConnectDismissed,
  storeSteamConnectDismissed
} from '@ui/lib/userPreferences'
import { useState } from 'react'

export const MatchesPage = () => {
  const { t } = useLocale()
  const { team } = useCurrentUser()
  const [view, setView] = useMatchCardView()
  const [search, setSearch] = useState('')
  const [debouncedSearch] = useDebouncedValue(search, { wait: 500 })

  // An empty search is left out, so it shares a cached feed with no search
  const filter = { search: debouncedSearch.trim() || undefined }

  useSteamToast()

  const { data: steam, isPending: isSteamPending } = useSteamAccount()
  const { handleConnect, isConnecting } = useConnectSteamFlow(
    SteamReturnPage.Matches
  )
  const { showInfoToast } = useToast()
  const [isSteamConnectDismissed, setSteamConnectDismissed] = useState(
    loadSteamConnectDismissed
  )

  const dismissSteamConnect = () => {
    setSteamConnectDismissed(true)
    storeSteamConnectDismissed()
    showInfoToast(t('steam.dismissed'))
  }

  return (
    <PageContent className='mx-auto w-full max-w-3xl'>
      <div className='flex flex-wrap gap-2'>
        <SearchInput
          className='min-w-48 flex-1'
          placeholder={t('searchBy.maps')}
          value={search}
          onChange={setSearch}
        />
        <MatchCardViewDropdown value={view} onChange={setView} />
      </div>
      {isSteamPending ? (
        <MatchesSkeleton view={view} />
      ) : (
        <>
          {steam === null && !isSteamConnectDismissed && (
            <SteamConnectCard
              isPending={isConnecting}
              onConnect={handleConnect}
              onDismiss={dismissSteamConnect}
            />
          )}
          <TeamMatchesSection
            teamId={team?.id}
            viewerSteamId={steam?.steamId}
            view={view}
            filter={filter}
            queryOptions={userTeamQueryOptions}
          />
        </>
      )}
    </PageContent>
  )
}
