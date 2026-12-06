import { describe, expect, test } from 'bun:test'
import { Hono } from 'hono'

import type { DeviceInfo } from '../device'

import { getDeviceInfo } from '../device'

const getDevice = async (headers: Record<string, string>) => {
  const app = new Hono()
  app.get('/', c => c.json(getDeviceInfo(c)))

  const res = await app.request('/', { headers })

  return (await res.json()) as DeviceInfo
}

describe('getDeviceInfo', () => {
  test('returns the client IP and the user agent', async () => {
    const result = await getDevice({
      'x-forwarded-for': '6.6.6.6, 203.0.113.1',
      'user-agent': 'Mozilla/5.0 Test Browser'
    })

    expect(result).toEqual({
      ipAddress: '203.0.113.1',
      userAgent: 'Mozilla/5.0 Test Browser'
    })
  })

  test('returns null values when headers are missing', async () => {
    const result = await getDevice({})

    expect(result).toEqual({ ipAddress: null, userAgent: null })
  })
})
