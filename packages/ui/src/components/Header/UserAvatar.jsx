import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarStatus
} from '@ui/components/ui'
import { getStatusBgColor } from '@ui/components/UserStatus'

export const UserAvatar = ({ nickname, status, avatarUrl }) => (
  <Avatar size='sm' className='overflow-visible'>
    {avatarUrl ? (
      <AvatarImage src={avatarUrl} alt='' className='rounded-full' />
    ) : (
      <AvatarFallback className='bg-foreground text-background text-lg'>
        {Array.from(nickname ?? '')[0] || '?'}
      </AvatarFallback>
    )}
    {status && <AvatarStatus color={getStatusBgColor(status)} />}
  </Avatar>
)
