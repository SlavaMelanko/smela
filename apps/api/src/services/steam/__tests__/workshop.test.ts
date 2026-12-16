import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test'

import { SteamApiError } from '../errors'
import { fetchWorkshopPreviews } from '../workshop'

const detailsResponse = (items: unknown[]) =>
  Response.json({ response: { publishedfiledetails: items } })

const failureOf = async (call: Promise<unknown>) =>
  call.then(
    () => undefined,
    (err: unknown) => err
  )

describe('fetchWorkshopPreviews', () => {
  let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>>

  beforeEach(() => {
    fetchSpy = spyOn(globalThis, 'fetch')
  })

  afterEach(() => {
    fetchSpy.mockRestore()
  })

  it('maps each visible workshop id to its preview URL', async () => {
    fetchSpy.mockResolvedValueOnce(
      detailsResponse([
        { publishedfileid: '1', result: 1, preview_url: 'https://img/1' },
        { publishedfileid: '2', result: 9, preview_url: null }
      ])
    )

    const previews = await fetchWorkshopPreviews(['1', '2'])

    expect(previews).toEqual(new Map([['1', 'https://img/1']]))

    const body = fetchSpy.mock.calls[0]?.[1]?.body as URLSearchParams

    expect(body.get('itemcount')).toBe('2')
    expect(body.get('publishedfileids[1]')).toBe('2')
  })

  it('throws SteamApiError when Steam fails', async () => {
    fetchSpy.mockResolvedValueOnce(new Response(null, { status: 500 }))

    expect(await failureOf(fetchWorkshopPreviews(['1']))).toBeInstanceOf(
      SteamApiError
    )
  })

  it('throws SteamApiError on an unexpected response', async () => {
    fetchSpy.mockResolvedValueOnce(Response.json({ response: {} }))

    expect(await failureOf(fetchWorkshopPreviews(['1']))).toBeInstanceOf(
      SteamApiError
    )
  })
})
