import {
  AuthLayout,
  ErrorLayout,
  LegalLayout,
  PublicLayout,
  TeamLayout,
  UserLayout
} from '@smela/ui/layouts'
import { Role, userActiveStatuses } from '@smela/ui/lib/types'
import { LoginPage } from '@smela/ui/pages/auth'
import {
  ForbiddenErrorPage,
  GeneralErrorPage,
  NetworkErrorPage,
  NotFoundErrorPage
} from '@smela/ui/pages/errors'
import {
  AccountPage,
  HomePage,
  MapsHistoryPage,
  MapsLegacyPage,
  MatchesPage,
  SessionsPage,
  TeamGeneralPage,
  TeamMemberPage,
  TeamMembersPage
} from '@smela/ui/pages/user'
import {
  ErrorBoundary,
  PrivateRoute,
  PublicRoute,
  RootRedirect
} from '@smela/ui/routes'
import { createBrowserRouter, Navigate } from 'react-router-dom'

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    errorElement: <ErrorBoundary />,
    children: [{ path: '/', element: <RootRedirect /> }]
  },
  {
    element: (
      <PublicRoute>
        <AuthLayout />
      </PublicRoute>
    ),
    errorElement: <ErrorBoundary />,
    children: [
      { path: 'login', element: <LoginPage /> },
      {
        path: 'signup',
        lazy: () =>
          import('@smela/ui/pages/auth').then(m => ({
            Component: m.SignupPage
          }))
      },
      {
        path: 'reset-password',
        lazy: () =>
          import('@smela/ui/pages/auth').then(m => ({
            Component: m.ResetPasswordPage
          }))
      },
      {
        path: 'accept-invite',
        lazy: () =>
          import('@smela/ui/pages/auth').then(m => ({
            Component: m.AcceptInvitePage
          }))
      },
      {
        path: 'email-confirmation',
        lazy: () =>
          import('@smela/ui/pages/auth').then(m => ({
            Component: m.EmailConfirmationPage
          }))
      },
      {
        path: 'verify-email',
        lazy: () =>
          import('@smela/ui/pages/auth').then(m => ({
            Component: m.VerifyEmailPage
          }))
      }
    ]
  },
  {
    // Unguarded: PublicRoute would redirect the user away the moment OAuth
    // completes the session, before the welcome state reaches /home.
    element: <AuthLayout />,
    errorElement: <ErrorBoundary />,
    children: [
      {
        path: 'auth/google/callback',
        lazy: () =>
          import('@smela/ui/pages/auth').then(m => ({
            Component: m.GoogleOAuthCallbackPage
          }))
      }
    ]
  },
  {
    element: <LegalLayout />,
    errorElement: <ErrorBoundary />,
    children: [
      {
        path: 'terms',
        lazy: () =>
          import('@smela/ui/pages/legal').then(m => ({
            Component: m.TermsPage
          }))
      },
      {
        path: 'privacy',
        lazy: () =>
          import('@smela/ui/pages/legal').then(m => ({
            Component: m.PrivacyPage
          }))
      }
    ]
  },
  {
    element: (
      <PrivateRoute
        requireStatuses={userActiveStatuses}
        requireRoles={[Role.User]}
      >
        <UserLayout />
      </PrivateRoute>
    ),
    errorElement: <ErrorBoundary />,
    children: [
      {
        path: 'home',
        element: (
          <PrivateRoute requirePermissions={['view:dashboard']}>
            <HomePage />
          </PrivateRoute>
        )
      },
      {
        path: 'matches',
        element: (
          <PrivateRoute requireTeamPermissions={['view:teams']}>
            <MatchesPage />
          </PrivateRoute>
        )
      },
      {
        path: 'sessions',
        element: (
          <PrivateRoute requireTeamPermissions={['view:teams']}>
            <SessionsPage />
          </PrivateRoute>
        )
      },
      {
        path: 'maps',
        children: [
          { index: true, element: <Navigate to='history' replace /> },
          {
            path: 'history',
            element: (
              <PrivateRoute requireTeamPermissions={['view:teams']}>
                <MapsHistoryPage />
              </PrivateRoute>
            )
          },
          {
            path: 'legacy',
            element: (
              <PrivateRoute requireTeamPermissions={['view:teams']}>
                <MapsLegacyPage />
              </PrivateRoute>
            )
          }
        ]
      },
      {
        path: 'team',
        element: (
          <PrivateRoute requireTeamPermissions={['view:teams']}>
            <TeamLayout />
          </PrivateRoute>
        ),
        children: [
          { index: true, element: <Navigate to='general' replace /> },
          { path: 'general', element: <TeamGeneralPage /> },
          { path: 'members', element: <TeamMembersPage /> }
        ]
      },
      {
        path: 'team/members/:id',
        element: (
          <PrivateRoute requireTeamPermissions={['view:teams']}>
            <TeamMemberPage />
          </PrivateRoute>
        )
      },
      { path: 'account', element: <AccountPage /> }
    ]
  },
  {
    path: 'errors',
    element: <ErrorLayout />,
    children: [
      { path: 'forbidden', element: <ForbiddenErrorPage /> },
      { path: 'general', element: <GeneralErrorPage /> },
      { path: 'network', element: <NetworkErrorPage /> }
    ]
  },
  {
    path: '*',
    element: <ErrorLayout />,
    children: [{ path: '*', element: <NotFoundErrorPage /> }]
  }
])
