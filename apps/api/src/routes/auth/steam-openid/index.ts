import type { Context } from 'hono'

import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { AppError, ErrorCode } from '@/errors'
import { logger } from '@/logging'
import { HttpStatus } from '@/net/http'
import { getErrorTracker } from '@/services'
import { completeSteamConnect } from '@/use-cases/user'

import { connectedUrl, errorUrl } from './redirects'

const redirect = (c: Context<AppContext>, url: string) =>
  c.redirect(url, HttpStatus.MOVED_TEMPORARILY)

export const steamOpenIdRoute = new Hono<AppContext>()

// Public: the user comes back from Steam as a plain browser redirect.
// The one-time state token identifies who started the connection
steamOpenIdRoute.get('/steam/callback', async c => {
  const query = c.req.query()
  const { state } = query

  if (query['openid.mode'] === 'cancel') {
    logger.warn('Steam connect cancelled by the user')

    return redirect(c, errorUrl(ErrorCode.SteamConnectCancelled))
  }

  if (!state) {
    return redirect(c, errorUrl(ErrorCode.SteamConnectInvalidState))
  }

  try {
    await completeSteamConnect(state, query)

    return redirect(c, connectedUrl())
  } catch (err) {
    const errorCode =
      err instanceof AppError ? err.code : ErrorCode.SteamConnectFailed

    // Past this redirect the failure is silent to us, so capture real failures.
    // Expected outcomes (expired state, account already linked) are not errors
    if (
      !(err instanceof AppError) ||
      errorCode === ErrorCode.SteamConnectFailed
    ) {
      getErrorTracker().captureError(
        err instanceof Error ? err : new Error(String(err))
      )
    }

    return redirect(c, errorUrl(errorCode))
  }
})
