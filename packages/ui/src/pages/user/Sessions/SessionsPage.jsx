import { PageContent } from '@ui/components/PageContent'
import { TeamSessionsSection } from '@ui/components/team'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { userTeamQueryOptions } from '@ui/hooks/useTeam'

const getMatchLink = match => `/matches?match=${match.id}`

export const SessionsPage = () => {
  const { team } = useCurrentUser()

  return (
    <PageContent className='mx-auto w-full max-w-3xl'>
      <TeamSessionsSection
        teamId={team?.id}
        queryOptions={userTeamQueryOptions}
        getMatchLink={getMatchLink}
      />
    </PageContent>
  )
}
