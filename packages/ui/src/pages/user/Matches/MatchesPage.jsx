import { Matches, toMatches } from '@ui/components/matches'
import { PageContent } from '@ui/components/PageContent'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useSteamAccount } from '@ui/hooks/useSteam'
import { userTeamQueryOptions, useTeamMatches } from '@ui/hooks/useTeam'

export const MatchesPage = () => {
  const { team } = useCurrentUser()
  const { data: steam, isPending: isSteamPending } = useSteamAccount()
  const { data, isPending, isError, error, refetch } = useTeamMatches(
    team?.id,
    userTeamQueryOptions
  )

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isPending || isSteamPending) {
    return <Spinner />
  }

  return (
    <PageContent className='mx-auto w-full max-w-3xl'>
      <Matches matches={toMatches(data, steam?.steamId)} />
    </PageContent>
  )
}
