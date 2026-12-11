import { SteamAccountCard, SteamConnectCard } from '@ui/components/profile'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import { useDisconnectSteamFlow } from '@ui/hooks/useDisconnectSteamFlow'
import { useLocale } from '@ui/hooks/useLocale'
import {
  useConnectSteam,
  useSteamAccount,
  useSyncSteam
} from '@ui/hooks/useSteam'
import { useToast } from '@ui/hooks/useToast'

import { useSteamToast } from './useSteamToast'

export const SteamTab = () => {
  const { t, te } = useLocale()
  const { showSuccessToast, showErrorToast } = useToast()
  const { data: steam, isPending, isError, error } = useSteamAccount()

  const { mutate: connect, isPending: isConnecting } = useConnectSteam()

  const { mutate: sync, isPending: isSyncing } = useSyncSteam()

  const handleSync = () =>
    sync(undefined, {
      onSuccess: () => showSuccessToast(t('steam.synced')),
      onError: err => showErrorToast(te(err))
    })

  const { handleDisconnect, isDisconnecting } = useDisconnectSteamFlow()

  useSteamToast()

  if (isError) {
    return <ErrorState error={error} />
  }

  if (isPending) {
    return <Spinner />
  }

  if (!steam) {
    return (
      <SteamConnectCard isPending={isConnecting} onConnect={() => connect()} />
    )
  }

  return (
    <SteamAccountCard
      steam={steam}
      onSync={handleSync}
      isSyncing={isSyncing}
      onDisconnect={handleDisconnect}
      isDisconnecting={isDisconnecting}
    />
  )
}
