import { Matches, toMatches } from '@ui/components/matches'
import { PageContent } from '@ui/components/PageContent'
import { SteamConnectCard } from '@ui/components/profile'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useConnectSteamFlow } from '@ui/hooks/useConnectSteamFlow'
import { useSteamAccount } from '@ui/hooks/useSteam'
import { useSteamToast } from '@ui/hooks/useSteamToast'
import {
  userTeamQueryOptions,
  useTeamMatchAvatars,
  useTeamMatches
} from '@ui/hooks/useTeam'
import { SteamReturnPage } from '@ui/lib/types'

export const MatchesPage = () => {
  const { team } = useCurrentUser()

  useSteamToast()

  const { data: steam, isPending: isSteamPending } = useSteamAccount()
  const { handleConnect, isConnecting } = useConnectSteamFlow(
    SteamReturnPage.Matches
  )
  const { data, isPending, isError, error, refetch } = useTeamMatches(
    team?.id,
    userTeamQueryOptions
  )
  const { data: avatars } = useTeamMatchAvatars(team?.id, {
    enabled: !!team?.id && !!data
  })

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isPending || isSteamPending) {
    return <Spinner />
  }

  return (
    <PageContent className='mx-auto w-full max-w-3xl'>
      {steam === null && (
        <SteamConnectCard isPending={isConnecting} onConnect={handleConnect} />
      )}
      <Matches matches={toMatches(data, steam?.steamId, avatars)} />
    </PageContent>
  )
}
