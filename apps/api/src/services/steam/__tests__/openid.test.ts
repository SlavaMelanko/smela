import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test'

import { env } from '@/env'

import { buildAuthUrl, verifyAssertion } from '../openid'

const STEAM_ID = '76561198000000000'
const STATE = 'state-nonce'

describe('openid', () => {
  let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>>

  const returnTo = () => {
    const url = new URL('/api/v1/auth/steam/callback', env.BE_BASE_URL)
    url.searchParams.set('state', STATE)

    return url.toString()
  }

  const assertion = (overrides: Record<string, string> = {}) => ({
    'openid.claimed_id': `https://steamcommunity.com/openid/id/${STEAM_ID}`,
    'openid.return_to': returnTo(),
    ...overrides
  })

  beforeEach(() => {
    fetchSpy = spyOn(globalThis, 'fetch')
  })

  afterEach(() => {
    fetchSpy.mockRestore()
  })

  describe('buildAuthUrl', () => {
    it('sends the user to Steam with a state bound return URL', () => {
      const url = new URL(buildAuthUrl(STATE))

      expect(url.origin + url.pathname).toBe(
        'https://steamcommunity.com/openid/login'
      )
      expect(url.searchParams.get('openid.mode')).toBe('checkid_setup')
      expect(url.searchParams.get('openid.return_to')).toBe(returnTo())
    })
  })

  describe('verifyAssertion', () => {
    it('returns the SteamID64 when Steam confirms the assertion', async () => {
      fetchSpy.mockResolvedValueOnce(new Response('is_valid:true\n'))

      expect(await verifyAssertion(assertion(), STATE)).toBe(STEAM_ID)
    })

    it('returns undefined when Steam rejects the assertion', async () => {
      fetchSpy.mockResolvedValueOnce(new Response('is_valid:false\n'))

      expect(await verifyAssertion(assertion(), STATE)).toBeUndefined()
    })

    it('rejects a return URL that does not match the state', async () => {
      const result = await verifyAssertion(
        assertion({ 'openid.return_to': 'https://evil.example/cb' }),
        STATE
      )

      expect(result).toBeUndefined()
      expect(fetchSpy).not.toHaveBeenCalled()
    })

    it('rejects a claimed id outside Steam', async () => {
      const result = await verifyAssertion(
        assertion({
          'openid.claimed_id': `https://evil.example/id/${STEAM_ID}`
        }),
        STATE
      )

      expect(result).toBeUndefined()
      expect(fetchSpy).not.toHaveBeenCalled()
    })
  })
})
