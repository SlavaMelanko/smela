import type { ErrorHandler } from 'hono'

import { HTTPException } from 'hono/http-exception'

import { isDevEnv } from '@/env'
import { AppError, ErrorCode, ErrorRegistry, toErrorResponse } from '@/errors'
import { logger } from '@/logging'
import { HttpStatus } from '@/net/http'
import { getErrorTracker } from '@/services'

// Only AppError and HTTPException carry client-safe messages. Any other error
// (e.g. a database or network failure) may expose internals, so it gets the generic one
const toPublicError = (err: Error): { code: ErrorCode; message: string } => {
  if (err instanceof AppError) {
    return { code: err.code, message: err.message }
  }

  if (err instanceof HTTPException) {
    const code =
      err.status >= HttpStatus.BAD_REQUEST &&
      err.status < HttpStatus.INTERNAL_SERVER_ERROR
        ? ErrorCode.BadRequest
        : ErrorCode.InternalError

    return { code, message: err.message || ErrorRegistry[code].message }
  }

  const code = ErrorCode.InternalError

  return { code, message: ErrorRegistry[code].message }
}

export const onError: ErrorHandler = (err, c) => {
  logger.error(err)

  getErrorTracker().captureError(err)

  const { code, message } = toPublicError(err)
  const { body, status } = toErrorResponse(code, message)
  const stack = isDevEnv() ? err.stack : undefined

  return c.json({ ...body, stack }, status)
}
