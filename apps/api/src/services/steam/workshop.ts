import { z } from 'zod'

import { seconds } from '@/utils/chrono'

import { SteamApiError } from './errors'

// Public endpoint: workshop details need no API key
const DETAILS_URL =
  'https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/'

const REQUEST_TIMEOUT_MS = seconds(5)

// Steam's result code for an item that exists and is visible
const RESULT_OK = 1

const detailsResponseSchema = z.object({
  response: z.object({
    publishedfiledetails: z.array(
      z.object({
        publishedfileid: z.string(),
        result: z.number(),
        preview_url: z.string().nullish()
      })
    )
  })
})

// Before: ['3070284539', '1']
// After: Map { '3070284539' => 'https://images.steamusercontent.com/ugc/…/' }
// Removed or private items have no preview, so the map can be smaller than the input
export const fetchWorkshopPreviews = async (
  workshopIds: string[]
): Promise<Map<string, string>> => {
  const body = new URLSearchParams({ itemcount: String(workshopIds.length) })

  workshopIds.forEach((id, index) => {
    body.append(`publishedfileids[${index}]`, id)
  })

  const res = await fetch(DETAILS_URL, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  }).catch((err: unknown) => {
    throw new SteamApiError('Steam GetPublishedFileDetails failed', {
      cause: err
    })
  })

  if (!res.ok) {
    throw new SteamApiError(
      `Steam GetPublishedFileDetails failed: ${res.status}`
    )
  }

  const parsed = detailsResponseSchema.safeParse(await res.json())

  if (!parsed.success) {
    throw new SteamApiError('Unexpected Steam GetPublishedFileDetails response')
  }

  return new Map(
    parsed.data.response.publishedfiledetails.flatMap(item =>
      item.result === RESULT_OK && item.preview_url
        ? [[item.publishedfileid, item.preview_url]]
        : []
    )
  )
}
