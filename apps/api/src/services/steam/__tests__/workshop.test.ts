import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test'

import { env } from '@/env'

import { SteamApiError, SteamNotConfiguredError } from '../errors'
import { fetchWorkshopMaps } from '../workshop'

const detailsResponse = (items: unknown[]) =>
  Response.json({ response: { publishedfiledetails: items } })

const failureOf = async (call: Promise<unknown>) =>
  call.then(
    () => undefined,
    (err: unknown) => err
  )

describe('fetchWorkshopMaps', () => {
  const originalKey = env.STEAM_WEB_API_KEY

  let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>>

  beforeEach(() => {
    env.STEAM_WEB_API_KEY = 'A'.repeat(32)
    fetchSpy = spyOn(globalThis, 'fetch')
  })

  afterEach(() => {
    env.STEAM_WEB_API_KEY = originalKey
    fetchSpy.mockRestore()
  })

  it('maps each visible workshop id to its title, image, and rating', async () => {
    fetchSpy.mockResolvedValueOnce(
      detailsResponse([
        {
          publishedfileid: '1',
          result: 1,
          title: 'Basalt',
          preview_url: 'https://img/1',
          vote_data: { score: 0.89, votes_up: 577, votes_down: 26 }
        },
        { publishedfileid: '2', result: 9 }
      ])
    )

    const maps = await fetchWorkshopMaps(['1', '2'])

    expect(maps).toEqual(
      new Map([
        ['1', { title: 'Basalt', imageUrl: 'https://img/1', rating: 4.5 }]
      ])
    )

    const url = new URL(String(fetchSpy.mock.calls[0]?.[0]))

    expect(url.searchParams.get('includevotes')).toBe('true')
    expect(url.searchParams.get('publishedfileids[1]')).toBe('2')
  })

  it('splits long id lists into several calls', async () => {
    fetchSpy
      .mockResolvedValueOnce(detailsResponse([]))
      .mockResolvedValueOnce(detailsResponse([]))

    const ids = Array.from({ length: 101 }, (_, index) => String(index))

    await fetchWorkshopMaps(ids)

    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })

  it('has no rating for an item without votes', async () => {
    fetchSpy.mockResolvedValueOnce(
      detailsResponse([
        {
          publishedfileid: '1',
          result: 1,
          title: 'Fresh map',
          preview_url: 'https://img/1',
          vote_data: { score: 0, votes_up: 0, votes_down: 0 }
        }
      ])
    )

    const maps = await fetchWorkshopMaps(['1'])

    expect(maps.get('1')?.rating).toBeNull()
  })

  it('throws SteamApiError when Steam fails', async () => {
    fetchSpy.mockResolvedValueOnce(new Response(null, { status: 500 }))

    expect(await failureOf(fetchWorkshopMaps(['1']))).toBeInstanceOf(
      SteamApiError
    )
  })

  it('throws SteamApiError on an unexpected response', async () => {
    fetchSpy.mockResolvedValueOnce(Response.json({ response: {} }))

    expect(await failureOf(fetchWorkshopMaps(['1']))).toBeInstanceOf(
      SteamApiError
    )
  })

  it('throws SteamNotConfiguredError without an API key', async () => {
    env.STEAM_WEB_API_KEY = undefined

    expect(await failureOf(fetchWorkshopMaps(['1']))).toBeInstanceOf(
      SteamNotConfiguredError
    )
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
