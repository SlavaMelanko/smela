import { useLocale } from '@ui/hooks/useLocale'
import { useConnectSteam } from '@ui/hooks/useSteam'
import { useToast } from '@ui/hooks/useToast'

// returnTo is the page the API sends the user back to after Steam
export const useConnectSteamFlow = returnTo => {
  const { te } = useLocale()
  const { showErrorToast } = useToast()
  const { mutate: connect, isPending: isConnecting } = useConnectSteam()

  const handleConnect = () =>
    connect(
      { returnTo },
      {
        onSuccess: ({ url }) => window.location.assign(url),
        onError: err => showErrorToast(te(err))
      }
    )

  return { handleConnect, isConnecting }
}
