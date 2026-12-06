import type { ContentfulStatusCode } from 'hono/utils/http-status'

import type { ErrorCode } from './codes'

import { APP_ERROR_NAME } from './app-error'
import { ErrorRegistry } from './registry'

/**
 * Builds the JSON body and status every error response shares, so all error
 * paths stay in one shape
 */
export const toErrorResponse = (
  code: ErrorCode,
  message = ErrorRegistry[code].message
) => ({
  body: { name: APP_ERROR_NAME, code, error: message },
  status: ErrorRegistry[code].status as ContentfulStatusCode
})
