import { describe, expect, it } from 'bun:test'
import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { ErrorCode } from '@/errors'
import { HttpStatus } from '@/net/http'

import { createEdgeGuard } from '../index'

const edgeSecret = 'a'.repeat(32)

const request = async (
  headers: Record<string, string>,
  secret = edgeSecret
) => {
  const app = new Hono<AppContext>()
  app.use('*', createEdgeGuard(secret))
  app.get('/test', c => c.json({ success: true }))

  return app.request('/test', { headers })
}

describe('edgeGuard', () => {
  it('lets requests from the edge through', async () => {
    const res = await request({ 'X-Edge-Secret': edgeSecret })

    expect(res.status).toBe(HttpStatus.OK)
  })

  it('rejects requests without the edge secret', async () => {
    const res = await request({})

    expect(res.status).toBe(HttpStatus.FORBIDDEN)
    expect(await res.json()).toMatchObject({ code: ErrorCode.Forbidden })
  })

  it('rejects requests with a wrong edge secret', async () => {
    const res = await request({ 'X-Edge-Secret': 'b'.repeat(32) })

    expect(res.status).toBe(HttpStatus.FORBIDDEN)
  })

  it('rejects a secret of a different length', async () => {
    const res = await request({ 'X-Edge-Secret': edgeSecret.slice(1) })

    expect(res.status).toBe(HttpStatus.FORBIDDEN)
  })

  it('lets every request through when no edge secret is set', async () => {
    const res = await request({}, '')

    expect(res.status).toBe(HttpStatus.OK)
  })
})
