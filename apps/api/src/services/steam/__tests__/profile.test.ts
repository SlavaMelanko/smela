import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test'

import { env } from '@/env'

import { SteamApiError, SteamNotConfiguredError } from '../errors'
import { fetchAvatarHashes, fetchProfile } from '../profile'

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

describe('fetchAvatarHashes', () => {
  let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>>
  const originalKey = env.STEAM_WEB_API_KEY

  const idsOf = (count: number) =>
    Array.from({ length: count }, (_, index) => `7656119800000${index}`)

  const requestedIds = (call: number) =>
    new URL(String(fetchSpy.mock.calls[call]?.[0])).searchParams
      .get('steamids')
      ?.split(',')

  beforeEach(() => {
    env.STEAM_WEB_API_KEY = 'A'.repeat(32)
    fetchSpy = spyOn(globalThis, 'fetch')
  })

  afterEach(() => {
    env.STEAM_WEB_API_KEY = originalKey
    fetchSpy.mockRestore()
  })

  it('maps each Steam id to its avatar hash', async () => {
    fetchSpy.mockResolvedValueOnce(
      playersResponse([
        { steamid: '1', avatarhash: 'a' },
        { steamid: '2', avatarhash: 'b' }
      ])
    )

    expect(await fetchAvatarHashes(['1', '2', '3'])).toEqual(
      new Map([
        ['1', 'a'],
        ['2', 'b']
      ])
    )
  })

  it('splits more than 100 ids into several calls', async () => {
    const steamIds = idsOf(150)

    fetchSpy
      .mockResolvedValueOnce(playersResponse([]))
      .mockResolvedValueOnce(playersResponse([]))

    await fetchAvatarHashes(steamIds)

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(requestedIds(0)).toEqual(steamIds.slice(0, 100))
    expect(requestedIds(1)).toEqual(steamIds.slice(100))
  })

  it('throws SteamApiError when Steam fails', async () => {
    fetchSpy.mockResolvedValueOnce(new Response(null, { status: 500 }))

    expect(await failureOf(fetchAvatarHashes(['1']))).toBeInstanceOf(
      SteamApiError
    )
  })
  it('throws SteamApiError when Steam times out', async () => {
    fetchSpy.mockRejectedValueOnce(
      new DOMException('The operation timed out', 'TimeoutError')
    )

    expect(await failureOf(fetchAvatarHashes(['1']))).toBeInstanceOf(
      SteamApiError
    )
  })
})
