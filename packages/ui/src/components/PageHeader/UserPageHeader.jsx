import { TimeAgoBadge, YouBadge } from '@ui/components/badges'
import { BackButton } from '@ui/components/buttons'
import { useLocale } from '@ui/hooks/useLocale'

import {
  PageHeader,
  PageHeaderContent,
  PageHeaderEmail,
  PageHeaderGroup,
  PageHeaderTitle
} from './PageHeader'
import { PageHeaderAvatar } from './PageHeaderAvatar'
import { CopyIdMenuItem, PageHeaderMenu } from './PageHeaderMenu'

const LastActiveInfo = ({ date }) => {
  const { t } = useLocale()

  return (
    <div className='flex gap-1'>
      <span className='text-sm text-muted-foreground'>{t('lastActive')}:</span>
      <TimeAgoBadge date={date} className='text-sm text-muted-foreground' />
    </div>
  )
}

export const UserPageHeader = ({ user, avatarUrl, isMe = false }) => {
  const { t } = useLocale()
  const showLastActive = !isMe && user?.lastActive

  return (
    <PageHeader>
      <PageHeaderGroup>
        <BackButton />
        <PageHeaderAvatar avatarUrl={avatarUrl} role={user?.role} />
        <PageHeaderContent>
          <PageHeaderTitle>
            {user?.nickname}
            {isMe && <YouBadge className='text-lg' />}
          </PageHeaderTitle>
          <PageHeaderEmail email={user?.email} />
        </PageHeaderContent>
      </PageHeaderGroup>
      <PageHeaderGroup>
        {showLastActive && (
          <div className='hidden sm:block'>
            <LastActiveInfo date={user.lastActive} />
          </div>
        )}
        <PageHeaderMenu>
          <CopyIdMenuItem id={user?.id} label={t('user.copyId')} />
        </PageHeaderMenu>
      </PageHeaderGroup>
    </PageHeader>
  )
}
