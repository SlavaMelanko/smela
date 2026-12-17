import { Spinner } from '@ui/components/Spinner'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { Navigate } from '@ui/hooks/useRouter'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
import {
  adminActiveStatuses,
  isAdmin,
  isUser,
  userActiveStatuses,
  UserStatus
} from '@ui/lib/types'

export const RootRedirect = () => {
  const { isPending, isAuthenticated, user: me, isError } = useCurrentUser()

  const showSpinner = useSpinDelay(isPending)

  if (isError) {
    return <Navigate to='/login' replace />
  }

  if (isPending || showSpinner) {
    return <Spinner />
  }

  if (!isAuthenticated) {
    return <Navigate to='/login' replace />
  }

  const status = me?.status

  if (isAuthenticated && status === UserStatus.New) {
    return <Navigate to='/email-confirmation' replace />
  }

  const role = me?.role

  if (isAuthenticated && isUser(role) && userActiveStatuses.includes(status)) {
    return <Navigate to='/home' replace />
  }

  if (
    isAuthenticated &&
    isAdmin(role) &&
    adminActiveStatuses.includes(status)
  ) {
    return <Navigate to='/dashboard' replace />
  }

  return <Navigate to='/login' replace />
}
