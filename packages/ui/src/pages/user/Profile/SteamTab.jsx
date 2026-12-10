import { SteamAccountCard, SteamConnectCard } from '@ui/components/profile'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import { useDisconnectSteamFlow } from '@ui/hooks/useDisconnectSteamFlow'
import { useConnectSteam, useSteamAccount } from '@ui/hooks/useSteam'

import { useSteamToast } from './useSteamToast'

export const SteamTab = () => {
  const { data: steam, isPending, isError, error } = useSteamAccount()

  const { mutate: connect, isPending: isConnecting } = useConnectSteam()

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
      onSync={() => connect()}
      onDisconnect={handleDisconnect}
      isDisconnecting={isDisconnecting}
    />
  )
}
