import type { Hono } from 'hono'

import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import { createTestApp, get, ModuleMocker } from '@/__tests__'
import { env } from '@/env'
import { AppError, ErrorCode } from '@/errors'
import { HttpStatus } from '@/net/http'

import { steamOpenIdRoute } from '..'

describe('auth /steam', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const CALLBACK_URL = '/api/v1/auth/steam/callback'

  let app: Hono
  let mockCompleteSteamConnect: any

  const pageUrl = (page: string, param: string, value: string) =>
    `${env.FE_USER_URL}/${page}?${param}=${encodeURIComponent(value)}`

  const accountUrl = (param: string, value: string) =>
    pageUrl('account', param, value)

  // The browser that started the connection carries the matching state cookie
  const getWithCookie = async (
    url: string,
    state = 'state-1',
    returnTo = 'account'
  ) =>
    get(app, url, {
      Cookie: `steam-connect=${encodeURIComponent(JSON.stringify({ state, returnTo }))}`
    })

  const expectRedirect = (res: Response, location: string) => {
    expect(res.status).toBe(HttpStatus.MOVED_TEMPORARILY)
    expect(res.headers.get('location')).toBe(location)
  }

  beforeEach(async () => {
    mockCompleteSteamConnect = mock(async () => {})

    await moduleMocker.mock('@/use-cases/user', () => ({
      completeSteamConnect: mockCompleteSteamConnect
    }))

    app = createTestApp('/api/v1/auth', steamOpenIdRoute)
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  describe('GET /steam/callback', () => {
    it('redirects to the account page when the connection succeeds', async () => {
      const res = await getWithCookie(
        `${CALLBACK_URL}?state=state-1&openid.mode=id_res`
      )

      expectRedirect(res, accountUrl('steam', 'connected'))
      expect(mockCompleteSteamConnect).toHaveBeenCalledWith('state-1', {
        state: 'state-1',
        'openid.mode': 'id_res'
      })
    })

    it('redirects back to the matches page when the connection started there', async () => {
      const res = await getWithCookie(
        `${CALLBACK_URL}?state=state-1&openid.mode=id_res`,
        'state-1',
        'matches'
      )

      expectRedirect(res, pageUrl('matches', 'steam', 'connected'))
    })

    it('falls back to the account page for an unknown return page', async () => {
      const res = await getWithCookie(
        `${CALLBACK_URL}?state=state-1&openid.mode=id_res`,
        'state-1',
        'https://evil.example'
      )

      expectRedirect(res, accountUrl('steam', 'connected'))
    })

    it('redirects with cancelled code when the user cancels at Steam', async () => {
      const res = await get(
        app,
        `${CALLBACK_URL}?state=state-1&openid.mode=cancel`
      )

      expectRedirect(
        res,
        accountUrl('steam_error', ErrorCode.SteamConnectCancelled)
      )
      expect(mockCompleteSteamConnect).not.toHaveBeenCalled()
    })

    it('redirects with invalid state code when state is missing', async () => {
      const res = await get(app, CALLBACK_URL)

      expectRedirect(
        res,
        accountUrl('steam_error', ErrorCode.SteamConnectInvalidState)
      )
      expect(mockCompleteSteamConnect).not.toHaveBeenCalled()
    })

    it.each([
      { kind: 'missing', cookie: undefined },
      { kind: 'different', cookie: 'other-state' }
    ])(
      'redirects with invalid state code when the state cookie is $kind',
      async ({ cookie }) => {
        const url = `${CALLBACK_URL}?state=state-1&openid.mode=id_res`
        const res = cookie
          ? await getWithCookie(url, cookie)
          : await get(app, url)

        expectRedirect(
          res,
          accountUrl('steam_error', ErrorCode.SteamConnectInvalidState)
        )
        expect(mockCompleteSteamConnect).not.toHaveBeenCalled()
      }
    )

    it('redirects with the error code of an expected failure', async () => {
      mockCompleteSteamConnect.mockRejectedValueOnce(
        new AppError(ErrorCode.SteamAccountAlreadyLinked)
      )

      const res = await getWithCookie(`${CALLBACK_URL}?state=state-1`)

      expectRedirect(
        res,
        accountUrl('steam_error', ErrorCode.SteamAccountAlreadyLinked)
      )
    })

    it('redirects with the generic failed code on an unexpected error', async () => {
      mockCompleteSteamConnect.mockRejectedValueOnce(new Error('boom'))

      const res = await getWithCookie(`${CALLBACK_URL}?state=state-1`)

      expectRedirect(
        res,
        accountUrl('steam_error', ErrorCode.SteamConnectFailed)
      )
    })
  })
})
