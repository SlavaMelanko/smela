import { useLocale } from '@ui/hooks/useLocale'
import { useSyncSteam } from '@ui/hooks/useSteam'
import { useToast } from '@ui/hooks/useToast'

export const useSyncSteamFlow = () => {
  const { t, te } = useLocale()
  const { showSuccessToast, showErrorToast } = useToast()
  const { mutate: sync, isPending: isSyncing } = useSyncSteam()

  const handleSync = () =>
    sync(undefined, {
      onSuccess: () => showSuccessToast(t('steam.synced')),
      onError: err => showErrorToast(te(err))
    })

  return { handleSync, isSyncing }
}
