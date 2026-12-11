import { FieldName, ProfileSection, SteamSection } from '@ui/components/profile'
import { useUpdateCurrentUser } from '@ui/hooks/useAuth'
import { isAdmin } from '@ui/lib/types'

export const ProfileTab = ({ user }) => {
  const { mutate, isPending } = useUpdateCurrentUser()

  return (
    <div className='flex flex-col gap-6'>
      <ProfileSection
        user={user}
        update={mutate}
        isUpdating={isPending}
        formFields={{ [FieldName.STATUS]: false }}
        canManageUsers
      />
      {/* Steam sign-in returns to the user app, which admins can't use */}
      <SteamSection readOnly={isAdmin(user.role)} />
    </div>
  )
}
