import type { Context } from 'hono'

import { env } from '@/env'

export const isAdminOrigin = (c: Context): boolean =>
  c.req.header('Origin') === env.FE_ADMIN_URL
