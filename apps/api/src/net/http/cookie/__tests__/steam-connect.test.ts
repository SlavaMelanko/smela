import { describe, expect, it } from 'bun:test'
import { Hono } from 'hono'

import { getSteamConnectCookie } from '../steam-connect'

describe('getSteamConnectCookie', () => {
  const read = async (cookie?: string) => {
    const app = new Hono().get('/', c => c.json(getSteamConnectCookie(c)))
    const res = await app.request('/', {
      headers: cookie === undefined ? {} : { Cookie: `steam-connect=${cookie}` }
    })

    return res.json() as Promise<{ state?: string; returnTo: string }>
  }

  const encode = (value: unknown) => encodeURIComponent(JSON.stringify(value))

  it('reads state and return page', async () => {
    expect(
      await read(encode({ state: 'state-1', returnTo: 'matches' }))
    ).toEqual({ state: 'state-1', returnTo: 'matches' })
  })

  it.each([
    { kind: 'missing', cookie: undefined },
    { kind: 'not JSON', cookie: 'raw-state' },
    { kind: 'null', cookie: encode(null) },
    { kind: 'an unknown page', cookie: encode({ state: 's', returnTo: 'x' }) }
  ])(
    'falls back to the account page when the cookie is $kind',
    async ({ cookie }) => {
      expect((await read(cookie)).returnTo).toBe('account')
    }
  )

  it('ignores a state that is not a string', async () => {
    const { state } = await read(encode({ state: 1, returnTo: 'matches' }))

    expect(state).toBeUndefined()
  })
})
