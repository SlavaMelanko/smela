import { PageContent } from '@ui/components/PageContent'
import { AccountPageHeader } from '@ui/components/PageHeader'
import {
  getAccountTabs,
  getAccountTabValues,
  ProfileTab as Tab
} from '@ui/components/profile'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import { Tabs, TabsContent, TabsLine } from '@ui/components/ui'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useHashTab } from '@ui/hooks/useHashTab'
import { useLocale } from '@ui/hooks/useLocale'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
import { useSteamToast } from '@ui/hooks/useSteamToast'

import { AppearanceTab } from './AppearanceTab'
import { ProfileTab } from './ProfileTab'
import { SecurityTab } from './SecurityTab'

export const AccountPage = () => {
  const { t } = useLocale()
  const { user: me, isPending, isError, error } = useCurrentUser()

  useSteamToast()

  const [activeTab, setActiveTab] = useHashTab(
    getAccountTabValues(),
    Tab.PROFILE
  )

  const isInitialLoad = isPending && !me
  const showSpinner = useSpinDelay(isInitialLoad)

  if (isError) {
    return <ErrorState error={error} />
  }

  if (isInitialLoad || showSpinner) {
    return <Spinner />
  }

  return (
    <PageContent>
      <AccountPageHeader user={me} />
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsLine tabs={getAccountTabs(t)} />
        <TabsContent value={Tab.PROFILE}>
          <ProfileTab user={me} />
        </TabsContent>
        <TabsContent value={Tab.APPEARANCE}>
          <AppearanceTab />
        </TabsContent>
        <TabsContent value={Tab.SECURITY}>
          <SecurityTab />
        </TabsContent>
      </Tabs>
    </PageContent>
  )
}
