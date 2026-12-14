import type { Context } from 'hono'

import { SteamReturnPage } from '@smela/contracts'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'

import { isDevOrTestEnv } from '@/env'

const STEAM_CONNECT_COOKIE = 'steam-connect'
const MAX_AGE = 600 // seconds

interface SteamConnectCookie {
  state?: string
  returnTo: SteamReturnPage
}

export const setSteamConnectCookie = (
  c: Context,
  value: Required<SteamConnectCookie>
): void => {
  setCookie(c, STEAM_CONNECT_COOKIE, JSON.stringify(value), {
    httpOnly: true,
    secure: !isDevOrTestEnv(),
    sameSite: 'lax',
    maxAge: MAX_AGE,
    path: '/'
  })
}

const isReturnPage = (value: unknown): value is SteamReturnPage =>
  Object.values(SteamReturnPage).includes(value as SteamReturnPage)

// A missing or tampered cookie yields no state and falls back to the account page
export const getSteamConnectCookie = (c: Context): SteamConnectCookie => {
  try {
    const { state, returnTo } = JSON.parse(
      getCookie(c, STEAM_CONNECT_COOKIE) ?? ''
    ) as Record<string, unknown>

    return {
      state: typeof state === 'string' ? state : undefined,
      returnTo: isReturnPage(returnTo) ? returnTo : SteamReturnPage.Account
    }
  } catch {
    return { returnTo: SteamReturnPage.Account }
  }
}

export const deleteSteamConnectCookie = (c: Context): void => {
  deleteCookie(c, STEAM_CONNECT_COOKIE, { path: '/' })
}
