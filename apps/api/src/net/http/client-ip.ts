import type { Context } from 'hono'

import { env } from '@/env'

const EDGE_SECRET_HEADER = 'X-Edge-Secret'
const CLIENT_IP_HEADER = 'X-Client-IP'

/**
 * Returns the IP address of the client, or null if it is unknown.
 *
 * Only the edge proxy in front of the API (it knows EDGE_SECRET) can vouch for
 * the client IP through X-Client-IP. Any other request gets the last
 * X-Forwarded-For entry, which Cloud Run appends. Earlier entries come from the
 * client and can be faked, so they are never trusted.
 */
export const getClientIp = (
  c: Context,
  edgeSecret = env.EDGE_SECRET
): string | null => {
  const isFromEdge =
    !!edgeSecret && c.req.header(EDGE_SECRET_HEADER) === edgeSecret

  if (isFromEdge) {
    const clientIp = c.req.header(CLIENT_IP_HEADER)?.trim()

    if (clientIp) {
      return clientIp
    }
  }

  return c.req.header('X-Forwarded-For')?.split(',').at(-1)?.trim() || null
}
