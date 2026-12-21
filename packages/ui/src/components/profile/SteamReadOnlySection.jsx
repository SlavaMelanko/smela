import { TextSeparator } from '@ui/components/Separator'
import { ErrorState } from '@ui/components/states'
import { useLocale } from '@ui/hooks/useLocale'

import { SteamAccountCard } from './SteamAccountCard'

// A connected Steam account without actions, renders nothing when not connected.
// Takes a Steam query. Disabled actions stay visible for the account's own user
export const SteamReadOnlySection = ({
  query,
  showDisabledActions = false
}) => {
  const { t } = useLocale()
  const { data: steam, isPending, isError, error } = query

  if (isError) {
    return <ErrorState error={error} />
  }

  if (isPending || !steam) {
    return null
  }

  return (
    <>
      <TextSeparator text={t('steam.label')} align='left' />
      <SteamAccountCard steam={steam} readOnly={showDisabledActions} />
    </>
  )
}
