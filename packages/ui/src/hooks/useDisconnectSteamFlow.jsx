import { DisconnectSteamDialog } from '@ui/components/dialogs'
import { useLocale } from '@ui/hooks/useLocale'
import { useModal } from '@ui/hooks/useModal'
import { useDisconnectSteam } from '@ui/hooks/useSteam'
import { useToast } from '@ui/hooks/useToast'

export const useDisconnectSteamFlow = () => {
  const { t, te } = useLocale()
  const { openModal } = useModal()
  const { showSuccessToast, showErrorToast } = useToast()
  const { mutate: disconnect, isPending: isDisconnecting } =
    useDisconnectSteam()

  const handleDisconnect = () => {
    const close = openModal({
      children: (
        <DisconnectSteamDialog
          onClose={() => close()}
          onConfirm={() => {
            close()
            disconnect(undefined, {
              onSuccess: () => showSuccessToast(t('steam.disconnect.success')),
              onError: error => showErrorToast(te(error))
            })
          }}
        />
      )
    })
  }

  return { handleDisconnect, isDisconnecting }
}
