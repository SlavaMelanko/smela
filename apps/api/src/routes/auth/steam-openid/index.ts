import type { Context } from 'hono'

import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { env } from '@/env'
import { AppError, ErrorCode } from '@/errors'
import { logger } from '@/logging'
import { HttpStatus } from '@/net/http'
import { getErrorTracker } from '@/services'
import { completeSteamConnect } from '@/use-cases/user'

const redirect = (c: Context<AppContext>, url: string) =>
  c.redirect(url, HttpStatus.MOVED_TEMPORARILY)

// The frontend turns the query param into a toast
const buildAccountUrl = (param: 'steam' | 'steam_error', value: string) => {
  const url = new URL(`${env.FE_USER_URL}/account`)
  url.searchParams.set(param, value)

  return url.toString()
}

export const steamOpenIdRoute = new Hono<AppContext>()

// Public: the user comes back from Steam as a plain browser redirect.
// The one-time state token identifies who started the connection
steamOpenIdRoute.get('/steam/callback', async c => {
  const query = c.req.query()
  const { state } = query

  if (query['openid.mode'] === 'cancel') {
    logger.warn('Steam connect cancelled by the user')

    return redirect(
      c,
      buildAccountUrl('steam_error', ErrorCode.SteamConnectCancelled)
    )
  }

  if (!state) {
    return redirect(
      c,
      buildAccountUrl('steam_error', ErrorCode.SteamConnectInvalidState)
    )
  }

  try {
    await completeSteamConnect(state, query)

    return redirect(c, buildAccountUrl('steam', 'connected'))
  } catch (err) {
    // Past this redirect the failure is silent to us, so always capture
    getErrorTracker().captureError(
      err instanceof Error ? err : new Error(String(err))
    )

    const errorCode =
      err instanceof AppError ? err.code : ErrorCode.SteamConnectFailed

    return redirect(c, buildAccountUrl('steam_error', errorCode))
  }
})
