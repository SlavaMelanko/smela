import { TextSeparator } from '@ui/components/Separator'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import { useConnectSteamFlow } from '@ui/hooks/useConnectSteamFlow'
import { useDisconnectSteamFlow } from '@ui/hooks/useDisconnectSteamFlow'
import { useLocale } from '@ui/hooks/useLocale'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
import { useSteamAccount } from '@ui/hooks/useSteam'
import { useSyncSteamFlow } from '@ui/hooks/useSyncSteamFlow'
import { SteamReturnPage } from '@ui/lib/types'

import { SteamAccountCard } from './SteamAccountCard'
import { SteamConnectCard } from './SteamConnectCard'
import { SteamReadOnlySection } from './SteamReadOnlySection'

// The owner's own Steam account: connect, sync and disconnect.
// Read-only shows a connected account with disabled actions and hides the rest
export const SteamSection = ({ readOnly = false }) => {
  const { t } = useLocale()
  const query = useSteamAccount()
  const { handleConnect, isConnecting } = useConnectSteamFlow(
    SteamReturnPage.Account
  )
  const { handleSync, isSyncing } = useSyncSteamFlow()
  const { handleDisconnect, isDisconnecting } = useDisconnectSteamFlow()
  const showSpinner = useSpinDelay(query.isPending)

  if (readOnly) {
    return <SteamReadOnlySection query={query} showDisabledActions />
  }

  const { data: steam, isPending, isError, error } = query

  const renderContent = () => {
    if (isError) {
      return <ErrorState error={error} />
    }

    if (isPending || showSpinner) {
      return <Spinner />
    }

    if (!steam) {
      return (
        <SteamConnectCard isPending={isConnecting} onConnect={handleConnect} />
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
      <TextSeparator text={t('steam.label')} align='left' />
      {renderContent()}
    </>
  )
}
