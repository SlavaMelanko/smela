import {
  FieldName,
  ProfileSection,
  SteamReadOnlySection,
  SteamSection
} from '@ui/components/profile'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useTeamMemberSteam, useUpdateTeamMember } from '@ui/hooks/useTeam'
import { isAdmin } from '@ui/lib/types'

export const ProfileTab = ({ team, member, canManageUsers = false }) => {
  const { user: me } = useCurrentUser()
  const { mutate, isPending: isUpdating } = useUpdateTeamMember(
    team?.id,
    member?.id,
    me?.id
  )

  // Your own Steam account comes from /me/steam, so skip the member request
  const steamQuery = useTeamMemberSteam(team?.id, member?.id, {
    enabled: !canManageUsers
  })

  const update = (data, options) => mutate({ member: data }, options)

  return (
    <div className='flex flex-col gap-6'>
      <ProfileSection
        user={member}
        update={update}
        isUpdating={isUpdating}
        formFields={{ [FieldName.STATUS]: false }}
        // Only the user can edit their own profile, team managers cannot
        canManageUsers={canManageUsers}
      />
      {canManageUsers ? (
        <SteamSection readOnly={isAdmin(me?.role)} />
      ) : (
        <SteamReadOnlySection query={steamQuery} />
      )}
    </div>
  )
}
