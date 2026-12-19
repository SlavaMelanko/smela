import { createMiddleware } from 'hono/factory'

import type { AppContext } from '@/context'

import { AppError, ErrorCode } from '@/errors'
import { isAdmin } from '@/types'

// For admin-only actions on routes that regular users also reach
export const requireAdminRole = createMiddleware<AppContext>(
  async (c, next) => {
    if (!isAdmin(c.get('user').role)) {
      throw new AppError(ErrorCode.Forbidden)
    }

    return next()
  }
)
