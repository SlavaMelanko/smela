import { z } from 'zod'

export const captchaEnvVars = {
  CAPTCHA_SECRET_KEY: z
    .string()
    .regex(/^[\w-]{40}$/, 'Invalid reCAPTCHA secret key format')
}

export const sentryEnvVars = {
  SENTRY_DSN: z.url().optional()
}

export const googleOAuthEnvVars = {
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_REDIRECT_URI: z
    .url()
    .default('http://localhost:3000/api/v1/auth/google/callback'),
  GOOGLE_OAUTH_STATE_COOKIE: z.string().min(1).default('google-oauth-state'),
  GOOGLE_OAUTH_STATE_COOKIE_MAX_AGE: z.coerce
    .number()
    .int()
    .positive()
    .default(600)
}

export const steamEnvVars = {
  // An empty value (as in .env.example) means the feature is off
  STEAM_WEB_API_KEY: z.preprocess(
    value => (value === '' ? undefined : value),
    z
      .string()
      .regex(/^[\dA-F]{32}$/i, 'Invalid Steam Web API key format')
      .optional()
  ),
  STEAM_REDIRECT_URI: z
    .url()
    .default('http://localhost:3000/api/v1/auth/steam/callback')
}
