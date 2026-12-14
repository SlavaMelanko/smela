import type { Hono } from 'hono'

import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import {
  createTestApp,
  ModuleMocker,
  post,
  testUuids,
  withClaims
} from '@/__tests__'
import { HttpStatus } from '@/net/http'

import { steamRoute } from '..'

describe('user /me/steam', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const CONNECT_URL = '/api/v1/user/me/steam/connect'
  const STEAM_URL = 'https://steam.test/login'

  let app: Hono
  let mockStartSteamConnect: any

  const readConnectCookie = (res: Response) => {
    const header = res.headers.get('set-cookie') ?? ''
    const value = /steam-connect=([^;]+)/.exec(header)?.[1] ?? ''

    return JSON.parse(decodeURIComponent(value)) as {
      state?: string
      returnTo: string
    }
  }

  beforeEach(async () => {
    mockStartSteamConnect = mock(async () => ({
      url: STEAM_URL,
      state: 'state-1'
    }))

    await moduleMocker.mock('@/use-cases/user', () => ({
      startSteamConnect: mockStartSteamConnect
    }))

    app = createTestApp('/api/v1/user', steamRoute, [
      withClaims({ id: testUuids.USER_1, email: 'test@example.com' })
    ])
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  describe('POST /me/steam/connect', () => {
    it('returns the Steam url and stores state and return page in a cookie', async () => {
      const res = await post(app, CONNECT_URL, { returnTo: 'matches' })

      expect(res.status).toBe(HttpStatus.OK)
      expect(await res.json()).toEqual({ url: STEAM_URL })
      expect(mockStartSteamConnect).toHaveBeenCalledWith(testUuids.USER_1)
      expect(readConnectCookie(res)).toEqual({
        state: 'state-1',
        returnTo: 'matches'
      })
    })

    it('returns to the account page when no return page is sent', async () => {
      const res = await post(app, CONNECT_URL, {})

      expect(res.status).toBe(HttpStatus.OK)
      expect(readConnectCookie(res).returnTo).toBe('account')
    })

    it('rejects an unknown return page', async () => {
      const res = await post(app, CONNECT_URL, {
        returnTo: 'https://evil.example'
      })

      expect(res.status).toBe(HttpStatus.BAD_REQUEST)
      expect(mockStartSteamConnect).not.toHaveBeenCalled()
    })
  })
})
