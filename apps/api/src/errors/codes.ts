export enum ErrorCode {
  EmailAlreadyInUse = 'auth/email-already-in-use',
  Forbidden = 'auth/forbidden',
  InvalidCredentials = 'auth/invalid-credentials',
  InvalidPassword = 'auth/invalid-password',
  Unauthorized = 'auth/unauthorized',
  GoogleEmailNotVerified = 'auth/google-email-not-verified',
  GoogleOAuthCancelled = 'auth/google-oauth-cancelled',
  GoogleOAuthFailed = 'auth/google-oauth-failed',
  GoogleOAuthInvalidState = 'auth/google-oauth-invalid-state',
  SteamAccountAlreadyLinked = 'auth/steam-account-already-linked',
  SteamConnectCancelled = 'auth/steam-connect-cancelled',
  SteamConnectFailed = 'auth/steam-connect-failed',
  SteamConnectInvalidState = 'auth/steam-connect-invalid-state',
  SteamNotConfigured = 'auth/steam-not-configured',

  TokenAlreadyUsed = 'token/already-used',
  TokenCancelled = 'token/cancelled',
  TokenDeprecated = 'token/deprecated',
  TokenExpired = 'token/expired',
  TokenNotFound = 'token/not-found',
  TokenTypeMismatch = 'token/type-mismatch',

  InvalidRefreshToken = 'refresh-token/invalid',
  RefreshTokenExpired = 'refresh-token/expired',
  RefreshTokenRevoked = 'refresh-token/revoked',
  MissingRefreshToken = 'refresh-token/missing',

  CaptchaInvalidToken = 'captcha/invalid-token',
  CaptchaValidationFailed = 'captcha/validation-failed',

  Conflict = 'resource/conflict',
  InternalError = 'system/internal-error',
  NotFound = 'resource/not-found',
  ValidationError = 'validation/error',

  RequestTooLarge = 'request/too-large',
  InvalidContentLength = 'request/invalid-content-length',
  ContentLengthMismatch = 'request/content-length-mismatch',
  BadRequest = 'request/bad'
}
