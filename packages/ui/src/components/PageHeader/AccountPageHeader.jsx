import { useSteamAccount } from '@ui/hooks/useSteam'

import {
  PageHeader,
  PageHeaderContent,
  PageHeaderEmail,
  PageHeaderGroup,
  PageHeaderTitle
} from './PageHeader'
import { PageHeaderAvatar } from './PageHeaderAvatar'

export const AccountPageHeader = ({ user }) => {
  const { data: steam } = useSteamAccount()

  return (
    <PageHeader>
      <PageHeaderGroup>
        <PageHeaderAvatar avatarUrl={steam?.avatarUrl} role={user?.role} />
        <PageHeaderContent>
          <PageHeaderTitle>{user?.nickname}</PageHeaderTitle>
          <PageHeaderEmail email={user?.email} />
        </PageHeaderContent>
      </PageHeaderGroup>
    </PageHeader>
  )
}
