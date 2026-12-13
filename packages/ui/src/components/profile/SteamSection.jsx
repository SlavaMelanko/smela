import { TextSeparator } from '@ui/components/Separator'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import { useDisconnectSteamFlow } from '@ui/hooks/useDisconnectSteamFlow'
import { useLocale } from '@ui/hooks/useLocale'
import { useConnectSteam, useSteamAccount } from '@ui/hooks/useSteam'
import { useSyncSteamFlow } from '@ui/hooks/useSyncSteamFlow'
import { useToast } from '@ui/hooks/useToast'

import { SteamAccountCard } from './SteamAccountCard'
import { SteamConnectCard } from './SteamConnectCard'
import { SteamReadOnlySection } from './SteamReadOnlySection'

// The owner's own Steam account: connect, sync and disconnect.
// Read-only shows a connected account with disabled actions and hides the rest
export const SteamSection = ({ readOnly = false }) => {
  const { t, te } = useLocale()
  const { showErrorToast } = useToast()
  const query = useSteamAccount()
  const { mutate: connect, isPending: isConnecting } = useConnectSteam()
  const { handleSync, isSyncing } = useSyncSteamFlow()
  const { handleDisconnect, isDisconnecting } = useDisconnectSteamFlow()

  if (readOnly) {
    return <SteamReadOnlySection query={query} showDisabledActions />
  }

  const { data: steam, isPending, isError, error } = query

  const renderContent = () => {
    if (isError) {
      return <ErrorState error={error} />
    }

    if (isPending) {
      return <Spinner />
    }

    if (!steam) {
      return (
        <SteamConnectCard
          isPending={isConnecting}
          // Hands the browser over to Steam, the API redirects back to /account
          onConnect={() =>
            connect(undefined, {
              onSuccess: ({ url }) => window.location.assign(url),
              onError: err => showErrorToast(te(err))
            })
          }
        />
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

  return (
    <>
      <TextSeparator text={t('steam.name')} align='left' />
      {renderContent()}
    </>
  )
}
