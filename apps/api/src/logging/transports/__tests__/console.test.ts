import { afterEach, describe, expect, it } from 'bun:test'

import { ModuleMocker } from '@/__tests__'

import { createConsoleTransport } from '../console'

describe('createConsoleTransport', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('pretty-prints to stdout at the configured level', async () => {
    await moduleMocker.mock('@/env', () => ({ env: { LOG_LEVEL: 'warn' } }))

    expect(createConsoleTransport()).toEqual({
      target: 'pino-pretty',
      level: 'warn',
      options: { destination: 1, colorize: true }
    })
  })
})
