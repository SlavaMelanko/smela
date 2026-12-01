import { adminSystemRoute, adminTeamsRoute, adminUsersRoute } from './admin'
import {
  acceptInviteRoute,
  checkInviteRoute,
  googleOAuthRoute,
  loginRoute,
  logoutRoute,
  refreshTokenRoute,
  requestPasswordResetRoute,
  resendVerificationEmailRoute,
  resetPasswordRoute,
  signupRoute,
  verifyEmailRoute
} from './auth'
import { healthRoute } from './health'
import { ownerAdminsRoute } from './owner'
import { meRoute, teamsRoute } from './user'

export { healthRoute }

export const authPublicRoutes = [
  acceptInviteRoute,
  checkInviteRoute,
  googleOAuthRoute,
  loginRoute,
  logoutRoute,
  refreshTokenRoute,
  signupRoute,
  verifyEmailRoute,
  resendVerificationEmailRoute,
  requestPasswordResetRoute,
  resetPasswordRoute
]

export const userRoutesAllowNew = [meRoute]

export const userRoutesVerifiedOnly = [teamsRoute]

export const adminRoutes = [adminSystemRoute, adminTeamsRoute, adminUsersRoute]

export const ownerRoutes = [ownerAdminsRoute]
