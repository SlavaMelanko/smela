import { useLogout } from '@ui/hooks/useAuth'
import { useNavigate } from '@ui/hooks/useRouter'
import { useSteamAccount } from '@ui/hooks/useSteam'
import { LogOut, MessageCircleQuestion, User } from 'lucide-react'

import { AccountDropdown } from './AccountDropdown'

export const UserAccountDropdown = ({ user }) => {
  const navigate = useNavigate()
  const { mutate: logOut } = useLogout()
  const { data: steam } = useSteamAccount()

  const handleLogOut = () => {
    logOut(undefined, {
      onSettled: () => {
        navigate('/login')
      }
    })
  }

  const menu = [
    {
      label: 'account',
      icon: <User className='size-4' />,
      onClick: () => {
        navigate('/account')
      }
    },
    {
      label: 'support',
      icon: <MessageCircleQuestion className='size-4' />,
      onClick: () => {
        navigate('/support')
      }
    },
    {
      label: 'logout.noun',
      icon: <LogOut className='size-4' />,
      onClick: handleLogOut,
      separatorBefore: true,
      danger: true
    }
  ]

  return (
    <AccountDropdown
      nickname={user?.nickname}
      status={user?.status}
      avatarUrl={steam?.avatarUrl}
      menu={menu}
    />
  )
}
