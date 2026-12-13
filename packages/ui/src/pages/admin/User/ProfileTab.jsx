import { ProfileSection, SteamReadOnlySection } from '@ui/components/profile'
import { useUpdateUser, useUserSteam } from '@ui/hooks/useAdmin'
import { useCurrentUser } from '@ui/hooks/useAuth'

export const ProfileTab = ({ user }) => {
  const { can } = useCurrentUser()
  const { mutate, isPending } = useUpdateUser(user.id)
  const steamQuery = useUserSteam(user.id)

  return (
    <div className='flex flex-col gap-6'>
      <ProfileSection
        user={user}
        update={mutate}
        isUpdating={isPending}
        canManageUsers={can('manage:users')}
      />
      <SteamReadOnlySection query={steamQuery} />
    </div>
  )
}
