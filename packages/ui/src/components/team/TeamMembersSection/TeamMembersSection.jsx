import { InviteButton } from '@ui/components/buttons'
import { Spinner } from '@ui/components/Spinner'
import { EmptyState, ErrorState } from '@ui/components/states'
import {
  ColumnVisibilityDropdown,
  staticTableFeatures,
  Table,
  useTableConfig
} from '@ui/components/table'
import {
  createInviteItem,
  createOpenItem,
  createRemoveMemberItem
} from '@ui/components/table/contextMenuItems'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useLocale } from '@ui/hooks/useLocale'
import { useRemoveTeamMember } from '@ui/hooks/useRemoveTeamMember'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
import { useTeamMembers } from '@ui/hooks/useTeam'

import { getColumns } from './columns'
import { useInvite } from './useMemberInvite'

const TeamMembersRoot = ({ children }) => (
  <div className='flex flex-col gap-4'>{children}</div>
)

const TeamMembersToolbar = ({ children }) => (
  <div className='flex min-h-11 justify-end gap-4'>{children}</div>
)

export const TeamMembersSection = ({
  teamId,
  onRowClick,
  queryOptions = {},
  canManageTeams = false,
  protectedCreatorId
}) => {
  const { t, formatDate } = useLocale()
  const { user: me } = useCurrentUser()
  const {
    data: members,
    isPending,
    isError,
    error,
    refetch
  } = useTeamMembers(teamId, queryOptions)
  const {
    openInviteDialog,
    handleResendInvite,
    isResending,
    handleCancelInvite,
    isCancelling
  } = useInvite(teamId, !members?.length)
  const { handleRemoveMember, isDeleting } = useRemoveTeamMember(teamId)

  const openMemberProfile = onRowClick

  const contextMenu = [
    createOpenItem(t, openMemberProfile),
    ...(canManageTeams
      ? [
          createInviteItem(t, {
            handleResendInvite,
            isResending,
            handleCancelInvite,
            isCancelling
          }),
          createRemoveMemberItem(t, {
            handleRemoveMember,
            isDeleting,
            meId: me?.id,
            protectedCreatorId
          })
        ]
      : [])
  ]

  const columns = getColumns(t, formatDate, me?.id)

  const config = useTableConfig('team-members', {
    features: staticTableFeatures,
    columns,
    data: members ?? []
  })

  const isInitialLoad = isPending && !members
  const showSpinner = useSpinDelay(isInitialLoad)

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isInitialLoad || showSpinner) {
    return <Spinner />
  }

  if (!members.length) {
    return (
      <EmptyState text={t('team.members.empty')}>
        {canManageTeams && (
          <InviteButton
            label={t('invite.cta')}
            onClick={openInviteDialog}
            hideTextOnMobile={false}
          />
        )}
      </EmptyState>
    )
  }

  return (
    <TeamMembersRoot>
      <TeamMembersToolbar>
        <ColumnVisibilityDropdown
          config={config}
          createLabel={id => t(`table.members.${id}`)}
        />
        {canManageTeams && (
          <InviteButton label={t('invite.cta')} onClick={openInviteDialog} />
        )}
      </TeamMembersToolbar>

      <Table
        config={config}
        onRowClick={openMemberProfile}
        contextMenu={contextMenu}
      />
    </TeamMembersRoot>
  )
}
