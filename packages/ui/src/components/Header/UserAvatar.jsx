import { Avatar, AvatarFallback, AvatarStatus } from '@ui/components/ui'
import { getStatusBgColor } from '@ui/components/UserStatus'

export const UserAvatar = ({ nickname, status }) => (
  <Avatar size='sm' className='overflow-visible'>
    <AvatarFallback className='bg-foreground text-background text-lg'>
      {Array.from(nickname ?? '')[0] || '?'}
    </AvatarFallback>
    {status && <AvatarStatus color={getStatusBgColor(status)} />}
  </Avatar>
)
