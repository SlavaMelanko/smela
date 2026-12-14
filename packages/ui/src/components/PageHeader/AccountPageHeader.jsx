import { Avatar, AvatarImage } from '@ui/components/ui'
import { useSteamAccount } from '@ui/hooks/useSteam'

import {
  PageHeader,
  PageHeaderContent,
  PageHeaderEmail,
  PageHeaderGroup,
  PageHeaderIcon,
  PageHeaderTitle
} from './PageHeader'
import { getRoleIcon } from './utils'

export const AccountPageHeader = ({ user }) => {
  const { data: steam } = useSteamAccount()

  return (
    <PageHeader>
      <PageHeaderGroup>
        {steam?.avatarUrl ? (
          <Avatar size='lg'>
            <AvatarImage
              src={steam.avatarUrl}
              alt=''
              className='rounded-full'
            />
          </Avatar>
        ) : (
          <PageHeaderIcon icon={getRoleIcon(user?.role)} />
        )}
        <PageHeaderContent>
          <PageHeaderTitle>{user?.nickname}</PageHeaderTitle>
          <PageHeaderEmail email={user?.email} />
        </PageHeaderContent>
      </PageHeaderGroup>
    </PageHeader>
  )
}
