import { UserInfoForm } from '@ui/components/form'
import { TextSeparator } from '@ui/components/Separator'
import { useLocale } from '@ui/hooks/useLocale'
import { useToast } from '@ui/hooks/useToast'

export const ProfileSection = ({
  user,
  update,
  isUpdating,
  formFields,
  canManageUsers = false
}) => {
  const { t, te } = useLocale()
  const { showSuccessToast, showErrorToast } = useToast()

  const handleUpdate = data => {
    update(data, {
      onSuccess: () => {
        showSuccessToast(t('changesSaved'))
      },
      onError: error => {
        showErrorToast(te(error))
      }
    })
  }

  return (
    <div className='flex flex-col gap-6'>
      <TextSeparator text={t('personal')} align='left' />
      <UserInfoForm
        user={user}
        isSubmitting={isUpdating}
        onSubmit={handleUpdate}
        formFields={formFields}
        canManageUsers={canManageUsers}
      />
    </div>
  )
}
