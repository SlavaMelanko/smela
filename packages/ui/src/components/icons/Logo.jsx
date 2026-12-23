import { useNavigate } from '@ui/hooks/useRouter'
import { cn } from '@ui/lib/utils'

import { LogoMark } from './LogoMark'

export const Logo = ({ size = 'sm', className }) => {
  const navigate = useNavigate()

  const navigateHome = () => {
    navigate('/')
  }

  return (
    <LogoMark
      size={size}
      className={cn(
        'cursor-pointer rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className
      )}
      onClick={navigateHome}
      role='button'
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          navigateHome()
        }
      }}
      aria-label='Navigate to home page'
    />
  )
}
