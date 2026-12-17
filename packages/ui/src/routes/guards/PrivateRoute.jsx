import { Spinner } from '@ui/components/Spinner'
import { useHasAccess } from '@ui/hooks/useHasAccess'
import { Navigate } from '@ui/hooks/useRouter'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
import { ErrorInlineLayout } from '@ui/layouts'
import { ForbiddenErrorPage } from '@ui/pages/errors'

export const PrivateRoute = ({
  children,
  requireStatuses = [],
  requireRoles = [],
  requirePermissions = [],
  requireTeamPermissions = []
}) => {
  const { isPending, isAuthenticated, hasAccess } = useHasAccess({
    requireStatuses,
    requireRoles,
    requirePermissions,
    requireTeamPermissions
  })

  const showSpinner = useSpinDelay(isPending)

  if (isPending || showSpinner) {
    return <Spinner />
  }

  if (!isAuthenticated) {
    return <Navigate to='/' replace />
  }

  if (!hasAccess) {
    return (
      <ErrorInlineLayout>
        <ForbiddenErrorPage />
      </ErrorInlineLayout>
    )
  }

  return children
}
