import type { DestinationStream } from 'pino'

import pino from 'pino'
import pretty from 'pino-pretty'

import { env, isDevEnv, isTestEnv } from '@/env'

import { getTransports } from './transports'

const createDestination = (): DestinationStream => {
  if (isTestEnv()) {
    // Tests pretty-print in-process. Transports run in a worker thread,
    // which breaks `bun test --isolate`
    return pretty({ destination: 1, sync: true, colorize: true })
  }

  if (!isDevEnv()) {
    // JSON to stdout without a worker transport: the bundled image has no
    // node_modules, so a worker can't resolve its target
    return pino.destination(1)
  }

  return pino.transport({ targets: getTransports() })
}

const logger = pino(
  {
    level: env.LOG_LEVEL
  },
  createDestination()
)

export default logger
