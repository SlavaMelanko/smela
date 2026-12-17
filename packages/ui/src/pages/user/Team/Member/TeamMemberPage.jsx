import { PageContent } from '@ui/components/PageContent'
import { UserPageHeader } from '@ui/components/PageHeader'
import {
  getUserTabs,
  getUserTabValues,
  ProfileTab as Tab
} from '@ui/components/profile'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import { Tabs, TabsContent, TabsLine } from '@ui/components/ui'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useHashTab } from '@ui/hooks/useHashTab'
import { useLocale } from '@ui/hooks/useLocale'
import { Navigate, useLocation, useParams } from '@ui/hooks/useRouter'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
import { useSteamAccount } from '@ui/hooks/useSteam'
import {
  userTeamQueryOptions,
  useTeam,
  useTeamMember,
  useTeamMemberSteam
} from '@ui/hooks/useTeam'

import { MembershipTab } from './MembershipTab'
import { PermissionsTab } from './PermissionsTab'
import { ProfileTab } from './ProfileTab'

// Mirror: packages/ui/src/pages/admin/User/UserPage.jsx
export const TeamMemberPage = () => {
  const { id } = useParams()
  const { state } = useLocation()
  const { user: me, team: myTeam, canInTeam } = useCurrentUser()
  const { t } = useLocale()

  const {
    data: member,
    isPending,
    isError,
    error,
    refetch
  } = useTeamMember(myTeam?.id, id, {
    ...userTeamQueryOptions,
    initialData: state?.member ? { member: state.member } : undefined,
    initialDataUpdatedAt: 0
  })

  const { data: team } = useTeam(myTeam?.id, userTeamQueryOptions)

  const isOwnProfile = me?.id === id

  // Same queries as the Profile tab, so the cache serves both
  const { data: mySteam } = useSteamAccount({ enabled: isOwnProfile })
  const { data: memberSteam } = useTeamMemberSteam(myTeam?.id, id, {
    enabled: !isOwnProfile
  })
  const steam = isOwnProfile ? mySteam : memberSteam
  const isCreator = team?.creator?.id === id
  const canViewTeams = canInTeam('view:teams')
  const canManageTeams = canInTeam('manage:teams')

  const hasMembership = !isPending && !!myTeam && canViewTeams

  const [activeTab, setActiveTab] = useHashTab(
    getUserTabValues(hasMembership, canManageTeams),
    Tab.PROFILE
  )

  const isInitialLoad = isPending && !member
  const showSpinner = useSpinDelay(isInitialLoad)

  if (!myTeam) {
    return <Navigate to='/not-found' replace />
  }

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isInitialLoad || showSpinner) {
    return <Spinner />
  }

  return (
    <PageContent>
      <UserPageHeader
        user={member}
        avatarUrl={steam?.avatarUrl}
        isMe={isOwnProfile}
      />
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsLine tabs={getUserTabs(hasMembership, canManageTeams, t)} />
        <TabsContent value={Tab.PROFILE}>
          <ProfileTab
            member={member}
            team={myTeam}
            canManageUsers={isOwnProfile}
          />
        </TabsContent>
        {hasMembership && canViewTeams && (
          <TabsContent value={Tab.MEMBERSHIP}>
            <MembershipTab
              member={member}
              team={myTeam}
              canManageTeams={canManageTeams && !isOwnProfile}
            />
          </TabsContent>
        )}
        {hasMembership && canManageTeams && (
          <TabsContent value={Tab.PERMISSIONS}>
            <PermissionsTab
              memberId={id}
              teamId={myTeam.id}
              canManageTeams={canManageTeams && !isOwnProfile && !isCreator}
            />
          </TabsContent>
        )}
      </Tabs>
    </PageContent>
  )
}
