import type { MiddlewareHandler } from 'hono'

import { createMiddleware } from 'hono/factory'

import type { AppContext } from '@/context'

import { env } from '@/env'
import { ErrorCode, toErrorResponse } from '@/errors'
import { isFromEdge } from '@/net/http'

/**
 * Rejects requests that skipped the edge proxy, e.g. ones sent straight to the
 * run.app URL, so Cloudflare protection can't be bypassed. Off when no
 * EDGE_SECRET is set, as in local development and tests. The rejection is not
 * logged or tracked, because scanners would flood both
 */
export const createEdgeGuard = (
  edgeSecret = env.EDGE_SECRET
): MiddlewareHandler<AppContext> =>
  createMiddleware<AppContext>(async (c, next) => {
    if (!edgeSecret || isFromEdge(c, edgeSecret)) {
      return next()
    }

    const { body, status } = toErrorResponse(ErrorCode.Forbidden)

    return c.json(body, status)
  })

export const edgeGuard = createEdgeGuard()
