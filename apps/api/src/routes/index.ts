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
  steamOpenIdRoute,
  verifyEmailRoute
} from './auth'
import { ownerAdminsRoute } from './owner'
import { meRoute, steamRoute, teamsRoute } from './user'

export { healthRoute } from './health'

export const authPublicRoutes = [
  acceptInviteRoute,
  checkInviteRoute,
  googleOAuthRoute,
  loginRoute,
  logoutRoute,
  refreshTokenRoute,
  signupRoute,
  steamOpenIdRoute,
  verifyEmailRoute,
  resendVerificationEmailRoute,
  requestPasswordResetRoute,
  resetPasswordRoute
]

export const userRoutesAllowNew = [meRoute, steamRoute]

export const userRoutesVerifiedOnly = [teamsRoute]

export const adminRoutes = [adminSystemRoute, adminTeamsRoute, adminUsersRoute]

export const ownerRoutes = [ownerAdminsRoute]
