import type { Context } from 'hono'

import { Buffer } from 'node:buffer'
import { timingSafeEqual } from 'node:crypto'

import { env } from '@/env'

const EDGE_SECRET_HEADER = 'X-Edge-Secret'

/**
 * Tells whether the request came through the edge proxy, which sends the
 * shared EDGE_SECRET with every request. Always false when no secret is set
 */
export const isFromEdge = (
  c: Context,
  edgeSecret = env.EDGE_SECRET
): boolean => {
  const received = c.req.header(EDGE_SECRET_HEADER)

  if (!edgeSecret || !received) {
    return false
  }

  const a = Buffer.from(received)
  const b = Buffer.from(edgeSecret)

  return a.length === b.length && timingSafeEqual(a, b)
}
