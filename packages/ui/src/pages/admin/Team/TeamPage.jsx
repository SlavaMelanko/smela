import { MatchCardView } from '@ui/components/matches'
import { PageContent } from '@ui/components/PageContent'
import { TeamPageHeader } from '@ui/components/PageHeader'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import {
  getTeamTabs,
  TeamGeneralSection,
  TeamMatchesSection,
  TeamMembersSection,
  TeamSessionsSection,
  TeamTab
} from '@ui/components/team'
import { Tabs, TabsContent, TabsLine } from '@ui/components/ui'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useHashTab } from '@ui/hooks/useHashTab'
import { useLocale } from '@ui/hooks/useLocale'
import { useLocation, useNavigate, useParams } from '@ui/hooks/useRouter'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
import { useTeam } from '@ui/hooks/useTeam'
import { useUrlParams } from '@ui/hooks/useUrlParams'
import { isAdmin } from '@ui/lib/types'

// Stays on this team page and switches to the Matches tab
const getMatchLink = match => `?match=${match.id}#${TeamTab.MATCHES}`

export const TeamPage = () => {
  const { id: teamId } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { t } = useLocale()
  const { can, user } = useCurrentUser()
  const [activeTab, setActiveTab] = useHashTab(
    Object.values(TeamTab),
    TeamTab.GENERAL
  )

  const { match: focusedMatchId } = useUrlParams(['match'])

  const canManageTeams = can('manage:teams')
  const canManageSessions = isAdmin(user?.role)

  const {
    data: team,
    isPending,
    isError,
    error,
    refetch
  } = useTeam(teamId, {
    initialData: state?.team ? { team: state.team } : undefined,
    initialDataUpdatedAt: 0
  })

  const isInitialLoad = isPending && !team
  const showSpinner = useSpinDelay(isInitialLoad)

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isInitialLoad || showSpinner) {
    return <Spinner />
  }

  return (
    <PageContent>
      <TeamPageHeader id={team.id} name={team.name} website={team.website} />
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsLine
          tabs={getTeamTabs(team, t, {
            withMatches: true,
            withSessions: true
          })}
        />
        <TabsContent value={TeamTab.GENERAL}>
          <TeamGeneralSection team={team} canManageTeams={canManageTeams} />
        </TabsContent>
        <TabsContent
          value={TeamTab.MATCHES}
          className='mx-auto w-full max-w-3xl'
        >
          <TeamMatchesSection
            teamId={teamId}
            view={MatchCardView.Minimal}
            focusedMatchId={focusedMatchId}
          />
        </TabsContent>
        <TabsContent
          value={TeamTab.SESSIONS}
          className='mx-auto w-full max-w-3xl'
        >
          <TeamSessionsSection
            teamId={teamId}
            getMatchLink={getMatchLink}
            canManage={canManageSessions}
          />
        </TabsContent>
        <TabsContent value={TeamTab.MEMBERS}>
          <TeamMembersSection
            teamId={teamId}
            canManageTeams={canManageTeams}
            onRowClick={member =>
              navigate(`/users/${member.id}`, { state: { user: member } })
            }
          />
        </TabsContent>
      </Tabs>
    </PageContent>
  )
}
