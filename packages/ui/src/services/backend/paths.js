// Auth endpoints
export const GOOGLE_OAUTH_PATH = '/api/v1/auth/google'
export const SIGNUP_PATH = '/api/v1/auth/signup'
export const LOGIN_PATH = '/api/v1/auth/login'
export const VERIFY_EMAIL_PATH = '/api/v1/auth/verify-email'
export const RESEND_VERIFICATION_EMAIL_PATH =
  '/api/v1/auth/resend-verification-email'
export const REQUEST_PASSWORD_RESET_PATH = '/api/v1/auth/request-password-reset'
export const RESET_PASSWORD_PATH = '/api/v1/auth/reset-password'
export const CHECK_INVITE_PATH = '/api/v1/auth/check-invite'
export const ACCEPT_INVITE_PATH = '/api/v1/auth/accept-invite'
export const REFRESH_TOKEN_PATH = '/api/v1/auth/refresh-token'
export const LOGOUT_PATH = '/api/v1/auth/logout'

// User endpoints
export const ME_PATH = '/api/v1/user/me'
export const UPDATE_PASSWORD_PATH = '/api/v1/user/me/password'
export const STEAM_PATH = '/api/v1/user/verified/me/steam'
export const STEAM_CONNECT_PATH = `${STEAM_PATH}/connect`
export const STEAM_SYNC_PATH = `${STEAM_PATH}/sync`

// Admin endpoints
export const ADMIN_USERS_PATH = '/api/v1/admin/users'
export const ADMIN_USER_PATH = `${ADMIN_USERS_PATH}/:userId`
export const ADMIN_USER_STEAM_PATH = `${ADMIN_USER_PATH}/steam`
export const ADMIN_TEAMS_PATH = '/api/v1/admin/teams'
export const ADMIN_SYSTEM_PATH = '/api/v1/admin/system'
export const ADMIN_EMAIL_SENDER_PROFILES_PATH = `${ADMIN_SYSTEM_PATH}/email-sender-profiles`
export const ADMIN_EMAIL_SENDER_PROFILE_PATH = `${ADMIN_EMAIL_SENDER_PROFILES_PATH}/:profile`
export const ADMIN_SOCIAL_LINKS_PATH = `${ADMIN_SYSTEM_PATH}/social-links`
export const ADMIN_SOCIAL_LINK_PATH = `${ADMIN_SOCIAL_LINKS_PATH}/:id`

// Verified user/admin team operations
export const TEAMS_PATH = '/api/v1/user/verified/teams'
export const TEAM_PATH = `${TEAMS_PATH}/:teamId`
export const TEAM_SWITCH_PATH = `${TEAM_PATH}/switch`
export const TEAM_ACCEPT_INVITE_PATH = `${TEAM_PATH}/accept-invite`
export const TEAM_DECLINE_INVITE_PATH = `${TEAM_PATH}/decline-invite`
export const TEAM_MATCHES_PATH = `${TEAM_PATH}/matches`
export const TEAM_MATCH_AVATARS_PATH = `${TEAM_MATCHES_PATH}/avatars`
export const TEAM_MAPS_PATH = `${TEAM_PATH}/maps`
export const TEAM_WORKSHOP_MAPS_PATH = `${TEAM_MAPS_PATH}/steam`
export const TEAM_LEGACY_MAPS_PATH = `${TEAM_MAPS_PATH}/legacy`
export const TEAM_LEGACY_WORKSHOP_MAPS_PATH = `${TEAM_LEGACY_MAPS_PATH}/steam`
export const TEAM_SESSIONS_PATH = `${TEAM_PATH}/sessions`
export const TEAM_SESSIONS_FROM_MATCHES_PATH = `${TEAM_SESSIONS_PATH}/from-matches`
export const TEAM_SESSION_LINKS_PATH = `${TEAM_SESSIONS_PATH}/:sessionId/links`
export const TEAM_SESSION_LINK_PATH = `${TEAM_SESSION_LINKS_PATH}/:linkId`
export const TEAM_MEMBERS_PATH = `${TEAM_PATH}/members`
export const TEAM_MEMBERS_DEFAULT_PERMISSIONS_PATH = `${TEAM_MEMBERS_PATH}/default-permissions`
export const TEAM_MEMBER_PATH = `${TEAM_MEMBERS_PATH}/:memberId`
export const TEAM_MEMBER_PERMISSIONS_PATH = `${TEAM_MEMBER_PATH}/permissions`
export const TEAM_MEMBER_RESEND_INVITE_PATH = `${TEAM_MEMBER_PATH}/resend-invite`
export const TEAM_MEMBER_STEAM_PATH = `${TEAM_MEMBER_PATH}/steam`
export const TEAM_MEMBER_CANCEL_INVITE_PATH = `${TEAM_MEMBER_PATH}/cancel-invite`

// Owner endpoints
export const OWNER_ADMINS_PATH = '/api/v1/owner/admins'
export const OWNER_ADMINS_DEFAULT_PERMISSIONS_PATH = `${OWNER_ADMINS_PATH}/default-permissions`
export const OWNER_ADMIN_PATH = `${OWNER_ADMINS_PATH}/:adminId`
export const OWNER_ADMIN_PERMISSIONS_PATH = `${OWNER_ADMIN_PATH}/permissions`
export const OWNER_ADMINS_RESEND_INVITE_PATH = `${OWNER_ADMIN_PATH}/resend-invite`
export const OWNER_ADMINS_CANCEL_INVITE_PATH = `${OWNER_ADMIN_PATH}/cancel-invite`

export const buildPath = (template, params) => {
  return Object.entries(params).reduce(
    (url, [key, value]) => url.replace(`:${key}`, value),
    template
  )
}
