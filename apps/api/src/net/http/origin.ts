import type { Context } from 'hono'

import { env } from '@/env'
import { normalizeOrigin } from '@/net/url'

// Normalized, so a trailing slash or a path in FE_ADMIN_URL still matches
const adminOrigin = normalizeOrigin(env.FE_ADMIN_URL)

export const isAdminOrigin = (c: Context): boolean => {
  const origin = c.req.header('Origin')

  return !!origin && normalizeOrigin(origin) === adminOrigin
}
