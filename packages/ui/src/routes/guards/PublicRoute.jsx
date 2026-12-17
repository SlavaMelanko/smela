import { Spinner } from '@ui/components/Spinner'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { Navigate } from '@ui/hooks/useRouter'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
import { userActiveStatuses } from '@ui/lib/types'

export const PublicRoute = ({ children }) => {
  const { isPending, isAuthenticated, user: me } = useCurrentUser()

  const showSpinner = useSpinDelay(isPending)

  if (isPending || showSpinner) {
    return <Spinner />
  }

  if (isAuthenticated && userActiveStatuses.includes(me?.status)) {
    return <Navigate to='/' replace />
  }

  return children
}
