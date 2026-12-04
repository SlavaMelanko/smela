import type { Hono } from 'hono'

import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import { createTestApp, ModuleMocker, post } from '@/__tests__'
import { env } from '@/env'
import { HttpStatus } from '@/net/http'

import { logoutRoute } from '../index'

describe('auth /logout', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const LOGOUT_URL = '/api/v1/auth/logout'
  const REFRESH_TOKEN = 'refresh_token_123'

  const cookieHeader = {
    Cookie: `${env.COOKIE_REFRESH_TOKEN_NAME}=${REFRESH_TOKEN}`
  }

  let app: Hono
  let mockLogout: any

  beforeEach(async () => {
    mockLogout = mock(async () => {})

    await moduleMocker.mock('@/use-cases/auth/logout', () => ({
      logout: mockLogout
    }))

    app = createTestApp('/api/v1/auth', logoutRoute)
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  describe('POST /logout', () => {
    it('revokes refresh token and return no content', async () => {
      const res = await post(app, LOGOUT_URL, undefined, cookieHeader)

      expect(res.status).toBe(HttpStatus.NO_CONTENT)
      expect(mockLogout).toHaveBeenCalledWith(REFRESH_TOKEN)
      expect(await res.text()).toBe('')
    })

    it('deletes refresh cookie in response', async () => {
      const res = await post(app, LOGOUT_URL, undefined, cookieHeader)

      expect(res.status).toBe(HttpStatus.NO_CONTENT)

      const setCookie = res.headers.get('set-cookie')
      expect(setCookie).toContain(`${env.COOKIE_REFRESH_TOKEN_NAME}=`)
      expect(setCookie).toContain('Max-Age=0')
    })

    it('reads and deletes the admin cookie for the admin origin', async () => {
      const adminCookieName = `admin-${env.COOKIE_REFRESH_TOKEN_NAME}`

      const res = await post(app, LOGOUT_URL, undefined, {
        Origin: env.FE_ADMIN_URL,
        Cookie: `${adminCookieName}=${REFRESH_TOKEN}`
      })

      expect(res.status).toBe(HttpStatus.NO_CONTENT)
      expect(mockLogout).toHaveBeenCalledWith(REFRESH_TOKEN)
      expect(res.headers.get('set-cookie')).toContain(`${adminCookieName}=`)
    })

    it('ignores the user cookie for the admin origin', async () => {
      await post(app, LOGOUT_URL, undefined, {
        ...cookieHeader,
        Origin: env.FE_ADMIN_URL
      })

      expect(mockLogout).not.toHaveBeenCalledWith(REFRESH_TOKEN)
    })

    it('logs out when no refresh token exists', async () => {
      const res = await post(app, LOGOUT_URL)

      expect(res.status).toBe(HttpStatus.NO_CONTENT)
      expect(mockLogout).toHaveBeenCalledWith(undefined)
    })

    it('returns error status when use case throws', async () => {
      mockLogout.mockImplementation(async () => {
        throw new Error('Token revocation failed')
      })

      const res = await post(app, LOGOUT_URL, undefined, cookieHeader)

      expect(res.status).toBe(HttpStatus.INTERNAL_SERVER_ERROR)
    })
  })
})
