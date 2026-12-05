import type { NotFoundHandler } from 'hono'

import type { AppContext } from '@/context'

import { ErrorCode, toErrorResponse } from '@/errors'
import { getErrorTracker } from '@/services'

export const notFound: NotFoundHandler<AppContext> = c => {
  const { body, status } = toErrorResponse(ErrorCode.NotFound)
  const path = c.req.path

  getErrorTracker().captureMessage(`Not found: ${path}`, 'warning')

  return c.json({ ...body, path }, status)
}
