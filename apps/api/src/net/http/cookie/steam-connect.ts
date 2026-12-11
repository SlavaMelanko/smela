import type { Context } from 'hono'

import { deleteCookie, getCookie, setCookie } from 'hono/cookie'

import { isDevOrTestEnv } from '@/env'

const STEAM_CONNECT_STATE_COOKIE = 'steam-connect-state'
const MAX_AGE = 600 // seconds

export const setSteamConnectStateCookie = (c: Context, state: string): void => {
  setCookie(c, STEAM_CONNECT_STATE_COOKIE, state, {
    httpOnly: true,
    secure: !isDevOrTestEnv(),
    sameSite: 'lax',
    maxAge: MAX_AGE,
    path: '/'
  })
}

export const getSteamConnectStateCookie = (c: Context): string | undefined =>
  getCookie(c, STEAM_CONNECT_STATE_COOKIE)

export const deleteSteamConnectStateCookie = (c: Context): void => {
  deleteCookie(c, STEAM_CONNECT_STATE_COOKIE, { path: '/' })
}
