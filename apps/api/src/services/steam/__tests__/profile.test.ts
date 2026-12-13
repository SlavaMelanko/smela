import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test'

import { env } from '@/env'

import { SteamApiError, SteamNotConfiguredError } from '../errors'
import { fetchProfile } from '../profile'

const playersResponse = (players: unknown[]) =>
  Response.json({ response: { players } })

const steamId = '76561198000000000'

const failureOf = async (call: Promise<unknown>) =>
  call.then(
    () => undefined,
    (err: unknown) => err
  )

describe('fetchProfile', () => {
  let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>>
  const originalKey = env.STEAM_WEB_API_KEY

  beforeEach(() => {
    env.STEAM_WEB_API_KEY = 'A'.repeat(32)
    fetchSpy = spyOn(globalThis, 'fetch')
  })

  afterEach(() => {
    env.STEAM_WEB_API_KEY = originalKey
    fetchSpy.mockRestore()
  })

  it('maps the first player to a profile', async () => {
    fetchSpy.mockResolvedValueOnce(
      playersResponse([
        {
          personaname: 'gamer',
          avatarhash: 'abc',
          realname: 'John Doe',
          timecreated: 1_000_000
        }
      ])
    )

    expect(await fetchProfile(steamId)).toEqual({
      personaName: 'gamer',
      avatarHash: 'abc',
      realName: 'John Doe',
      accountCreatedAt: new Date(1_000_000_000)
    })
  })

  it('throws SteamApiError when Steam fails', async () => {
    fetchSpy.mockResolvedValueOnce(new Response(null, { status: 500 }))

    expect(await failureOf(fetchProfile(steamId))).toBeInstanceOf(SteamApiError)
  })

  it('throws SteamApiError when the player is missing', async () => {
    fetchSpy.mockResolvedValueOnce(playersResponse([]))

    expect(await failureOf(fetchProfile(steamId))).toBeInstanceOf(SteamApiError)
  })

  it('throws SteamNotConfiguredError without an API key', async () => {
    env.STEAM_WEB_API_KEY = undefined

    expect(await failureOf(fetchProfile(steamId))).toBeInstanceOf(
      SteamNotConfiguredError
    )
  })
})
