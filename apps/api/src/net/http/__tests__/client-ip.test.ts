import { describe, expect, it } from 'bun:test'
import { Hono } from 'hono'

import { getClientIp } from '../client-ip'

const edgeSecret = 'a'.repeat(32)

const getIp = async (
  headers: Record<string, string>,
  secret: string | undefined = edgeSecret
) => {
  const app = new Hono()
  app.get('/', c => c.json({ ip: getClientIp(c, secret) }))

  const res = await app.request('/', { headers })

  const body = (await res.json()) as { ip: string | null }

  return body.ip
}

describe('getClientIp', () => {
  it('takes the last X-Forwarded-For entry, which the platform appends', async () => {
    const ip = await getIp({ 'X-Forwarded-For': '6.6.6.6, 203.0.113.1' })

    expect(ip).toBe('203.0.113.1')
  })

  it('trims whitespace around the X-Forwarded-For entry', async () => {
    const ip = await getIp({ 'X-Forwarded-For': '6.6.6.6 ,  203.0.113.1 ' })

    expect(ip).toBe('203.0.113.1')
  })

  it('ignores X-Real-IP and CF-Connecting-IP from clients', async () => {
    const ip = await getIp({
      'X-Real-IP': '6.6.6.6',
      'CF-Connecting-IP': '7.7.7.7'
    })

    expect(ip).toBeNull()
  })

  it('trusts X-Client-IP when the edge secret matches', async () => {
    const ip = await getIp({
      'X-Edge-Secret': edgeSecret,
      'X-Client-IP': '198.51.100.1',
      'X-Forwarded-For': '10.0.0.1'
    })

    expect(ip).toBe('198.51.100.1')
  })

  it('ignores X-Client-IP when the edge secret is wrong', async () => {
    const ip = await getIp({
      'X-Edge-Secret': 'b'.repeat(32),
      'X-Client-IP': '6.6.6.6',
      'X-Forwarded-For': '203.0.113.1'
    })

    expect(ip).toBe('203.0.113.1')
  })

  it('ignores X-Client-IP when no edge secret is configured', async () => {
    const ip = await getIp(
      { 'X-Edge-Secret': '', 'X-Client-IP': '6.6.6.6' },
      undefined
    )

    expect(ip).toBeNull()
  })

  it('returns null when no header carries an IP', async () => {
    expect(await getIp({})).toBeNull()
  })
})
