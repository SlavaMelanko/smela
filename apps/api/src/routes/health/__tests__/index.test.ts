import type { Hono } from 'hono'

import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import { createTestApp, get, ModuleMocker } from '@/__tests__'
import { HttpStatus } from '@/net/http'

import { healthRoute } from '../index'

describe('health', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  let app: Hono
  let mockExecute: any

  beforeEach(async () => {
    mockExecute = mock(async () => [])

    await moduleMocker.mock('@/data', () => ({
      db: { execute: mockExecute }
    }))

    app = createTestApp('/health', healthRoute)
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  describe('GET /health', () => {
    it('returns ok without touching the database', async () => {
      const res = await get(app, '/health')

      expect(res.status).toBe(HttpStatus.OK)
      expect(await res.json()).toEqual({ status: 'ok' })
      expect(mockExecute).not.toHaveBeenCalled()
    })
  })

  describe('GET /health/ready', () => {
    it('returns ok when the database answers', async () => {
      const res = await get(app, '/health/ready')

      expect(res.status).toBe(HttpStatus.OK)
      expect(await res.json()).toEqual({ status: 'ok' })
      expect(mockExecute).toHaveBeenCalledTimes(1)
    })

    it('returns 503 when the database fails', async () => {
      mockExecute.mockImplementation(async () => {
        throw new Error('connection refused')
      })

      const res = await get(app, '/health/ready')

      expect(res.status).toBe(HttpStatus.SERVICE_UNAVAILABLE)
      expect(await res.json()).toEqual({ status: 'unavailable' })
    })
  })
})
