import { Avatar, AvatarFallback, AvatarImage } from '@ui/components/ui'

export const PlayerAvatar = ({ player }) => (
  <Avatar className='size-5 overflow-hidden'>
    {player.avatarUrl ? (
      <AvatarImage src={player.avatarUrl} alt='' />
    ) : (
      <AvatarFallback className='text-xs'>
        {Array.from(player.name ?? '')[0] || '?'}
      </AvatarFallback>
    )}
  </Avatar>
)
