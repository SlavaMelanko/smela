import type { Context } from 'hono'

import { deleteCookie, getCookie, setCookie } from 'hono/cookie'

import { env, isDevOrTestEnv } from '@/env'

import { isAdminOrigin } from '../origin'

const options = {
  maxAge: env.COOKIE_REFRESH_TOKEN_EXPIRATION,
  domain:
    env.COOKIE_REFRESH_TOKEN_DOMAIN && !isDevOrTestEnv()
      ? env.COOKIE_REFRESH_TOKEN_DOMAIN
      : undefined,
  httpOnly: true,
  secure: !isDevOrTestEnv(),
  sameSite: 'strict' as const,
  path: '/'
}

// Each frontend gets its own cookie, so user and admin sessions stay separate
const getCookieName = (c: Context) =>
  isAdminOrigin(c)
    ? `admin-${env.COOKIE_REFRESH_TOKEN_NAME}`
    : env.COOKIE_REFRESH_TOKEN_NAME

export const getRefreshCookie = (c: Context): string | undefined => {
  return getCookie(c, getCookieName(c))
}

export const setRefreshCookie = (c: Context, token: string): void => {
  setCookie(c, getCookieName(c), token, {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    maxAge: options.maxAge,
    path: options.path,
    ...(options.domain && { domain: options.domain })
  })
}

export const deleteRefreshCookie = (c: Context): void => {
  deleteCookie(c, getCookieName(c), {
    path: options.path,
    ...(options.domain && { domain: options.domain })
  })
}
