import { Avatar, AvatarImage } from '@ui/components/ui'

import { PageHeaderIcon } from './PageHeader'
import { getRoleIcon } from './utils'

// Shows the Steam avatar when the user has one, otherwise the role icon
export const PageHeaderAvatar = ({ avatarUrl, role }) =>
  avatarUrl ? (
    <Avatar size='lg'>
      <AvatarImage src={avatarUrl} alt='' className='rounded-full' />
    </Avatar>
  ) : (
    <PageHeaderIcon icon={getRoleIcon(role)} />
  )
