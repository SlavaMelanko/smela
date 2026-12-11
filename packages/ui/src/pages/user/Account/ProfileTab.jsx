import { FieldName, ProfileSection, SteamSection } from '@ui/components/profile'
import { TextSeparator } from '@ui/components/Separator'
import { useUpdateCurrentUser } from '@ui/hooks/useAuth'
import { useLocale } from '@ui/hooks/useLocale'
import { isAdmin } from '@ui/lib/types'

export const ProfileTab = ({ user }) => {
  const { t } = useLocale()
  const { mutate, isPending } = useUpdateCurrentUser()

  return (
    <div className='flex flex-col gap-6'>
      <TextSeparator text={t('personal')} align='left' />
      <ProfileSection
        user={user}
        update={mutate}
        isUpdating={isPending}
        formFields={{ [FieldName.STATUS]: false }}
        canManageUsers
      />
      {/* Steam sign-in returns to the user app, which admins can't use */}
      {!isAdmin(user.role) && <SteamSection />}
    </div>
  )
}
