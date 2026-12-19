import {
  AddSessionLinkDialog,
  RemoveSessionLinkDialog
} from '@ui/components/dialogs'
import { useLocale } from '@ui/hooks/useLocale'
import { useModal } from '@ui/hooks/useModal'
import {
  useAddTeamSessionLink,
  useRemoveTeamSessionLink
} from '@ui/hooks/useTeam'
import { useToast } from '@ui/hooks/useToast'

// Admin-only dialogs for the media links of a team's play sessions
export const useSessionLinkDialogs = teamId => {
  const { t, te } = useLocale()
  const { openModal } = useModal()
  const { showSuccessToast, showErrorToast } = useToast()
  const { mutate: addLink } = useAddTeamSessionLink(teamId)
  const { mutate: removeLink } = useRemoveTeamSessionLink(teamId)

  const notify = successKey => ({
    onSuccess: () => showSuccessToast(t(successKey)),
    onError: error => showErrorToast(te(error))
  })

  const openAddLinkDialog = (session, date) => {
    const close = openModal({
      children: (
        <AddSessionLinkDialog
          date={date}
          onClose={() => close()}
          onSubmit={data => {
            close()
            addLink(
              { sessionId: session.id, ...data },
              notify('sessionLink.add.success')
            )
          }}
        />
      )
    })
  }

  const openRemoveLinkDialog = (session, link) => {
    const close = openModal({
      size: 'sm',
      children: (
        <RemoveSessionLinkDialog
          link={link}
          onClose={() => close()}
          onConfirm={() => {
            close()
            removeLink(
              { sessionId: session.id, linkId: link.id },
              notify('sessionLink.remove.success')
            )
          }}
        />
      )
    })
  }

  return { openAddLinkDialog, openRemoveLinkDialog }
}
