import { CreateTeamDialog } from '@ui/components/dialogs'
import { useLocale } from '@ui/hooks/useLocale'
import { useModal } from '@ui/hooks/useModal'
import { useNavigate } from '@ui/hooks/useRouter'
import {
  useCreateUserTeam as useCreateUserTeamMutation,
  useSwitchTeam
} from '@ui/hooks/useTeam'
import { useToast } from '@ui/hooks/useToast'

export const useCreateUserTeam = () => {
  const { t, te } = useLocale()
  const { openModal } = useModal()
  const { showSuccessToast, showErrorToast } = useToast()
  const navigate = useNavigate()
  const { mutate: createTeam } = useCreateUserTeamMutation()
  const { mutate: switchTeam } = useSwitchTeam()

  const openCreateTeamDialog = () => {
    const close = openModal({
      children: (
        <CreateTeamDialog
          onClose={() => close()}
          onSubmit={data => {
            close()

            createTeam(data, {
              onSuccess: ({ team }) => {
                showSuccessToast(t('team.add.success'))

                // Make the new team active so its members can be invited right away
                switchTeam(team.id, {
                  onSuccess: () => navigate('/team/general'),
                  onError: error => showErrorToast(te(error))
                })
              },
              onError: error => {
                showErrorToast(te(error))
              }
            })
          }}
        />
      )
    })
  }

  return { openCreateTeamDialog }
}
