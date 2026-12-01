import type { TransportTargetOptions } from 'pino'

import { env } from '@/env'

export const createConsoleTransport = (): TransportTargetOptions => ({
  target: 'pino-pretty',
  level: env.LOG_LEVEL,
  options: {
    destination: 1, // stdout
    colorize: true
  }
})
