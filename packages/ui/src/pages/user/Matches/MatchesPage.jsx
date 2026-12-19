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
import { useSteamAccount } from '@ui/hooks/useSteam'
import { useSteamToast } from '@ui/hooks/useSteamToast'
import { userTeamQueryOptions } from '@ui/hooks/useTeam'
import { useUrlParams } from '@ui/hooks/useUrlParams'
import { SteamReturnPage } from '@ui/lib/types'

export const MatchesPage = () => {
  const { team } = useCurrentUser()
  const [view, setView] = useMatchCardView()
  const { match: focusedMatchId } = useUrlParams(['match'])

  useSteamToast()

  const { data: steam, isPending: isSteamPending } = useSteamAccount()
  const { handleConnect, isConnecting } = useConnectSteamFlow(
    SteamReturnPage.Matches
  )

  return (
    <PageContent className='mx-auto w-full max-w-3xl'>
      <MatchCardViewDropdown
        className='self-end'
        value={view}
        onChange={setView}
      />
      {isSteamPending ? (
        <MatchesSkeleton view={view} />
      ) : (
        <>
          {steam === null && (
            <SteamConnectCard
              isPending={isConnecting}
              onConnect={handleConnect}
            />
          )}
          <TeamMatchesSection
            teamId={team?.id}
            viewerSteamId={steam?.steamId}
            view={view}
            queryOptions={userTeamQueryOptions}
            focusedMatchId={focusedMatchId}
          />
        </>
      )}
    </PageContent>
  )
}
