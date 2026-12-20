import { z } from 'zod'

import { seconds } from '@/utils/chrono'

import { toChunks } from './chunks'
import { requireSteamApiKey } from './config'
import { SteamApiError } from './errors'

// Unlike ISteamRemoteStorage, this endpoint needs a key and returns votes
const DETAILS_URL =
  'https://api.steampowered.com/IPublishedFileService/GetDetails/v1/'

const REQUEST_TIMEOUT_MS = seconds(5)

// Steam's result code for an item that exists and is visible
const RESULT_OK = 1

// Previews can also be YouTube videos (1) or Sketchfab models (2)
const PREVIEW_TYPE_IMAGE = 0

const MAX_STARS = 5

// Ids go in the query string, so keep each URL well under proxy limits
const MAX_IDS_PER_CALL = 100

const detailsResponseSchema = z.object({
  response: z.object({
    publishedfiledetails: z.array(
      z.object({
        publishedfileid: z.string(),
        result: z.number(),
        title: z.string().nullish(),
        preview_url: z.string().nullish(),
        previews: z
          .array(
            z.object({
              sortorder: z.number().default(0),
              // Missing for video and 3D previews
              url: z.string().nullish(),
              // Protobuf leaves out zero values, and 0 is an image
              preview_type: z.number().default(PREVIEW_TYPE_IMAGE)
            })
          )
          .nullish(),
        vote_data: z
          .object({
            score: z.number(),
            votes_up: z.number(),
            votes_down: z.number()
          })
          .nullish()
      })
    )
  })
})

type WorkshopItem = z.infer<
  typeof detailsResponseSchema
>['response']['publishedfiledetails'][number]

type VoteData = WorkshopItem['vote_data']

export interface WorkshopMap {
  title: string | null
  imageUrls: string[] // cover first
  rating: number | null // 0-5 in half-star steps
}

// Before: { preview_url: 'cover', previews: [{ sortorder: 2, url: 'b', preview_type: 0 }, { sortorder: 1, url: 'a', preview_type: 0 }] }
// After: ['cover', 'a', 'b']
const toImageUrls = ({ preview_url, previews }: WorkshopItem) => {
  const images = (previews ?? [])
    .filter(preview => preview.preview_type === PREVIEW_TYPE_IMAGE)
    .sort((a, b) => a.sortorder - b.sortorder)
    .flatMap(preview => (preview.url ? [preview.url] : []))

  return preview_url ? [preview_url, ...images] : images
}

// Before: { score: 0.89, votes_up: 577, votes_down: 26 }
// After: 4.5
// Without votes there is no rating, not a zero
const toRating = (votes: VoteData) => {
  if (!votes || votes.votes_up + votes.votes_down === 0) {
    return null
  }

  return Math.round(votes.score * MAX_STARS * 2) / 2
}

const requestDetails = async (workshopIds: string[]): Promise<unknown> => {
  const params = new URLSearchParams({
    key: requireSteamApiKey(),
    includevotes: 'true',
    includeadditionalpreviews: 'true'
  })

  workshopIds.forEach((id, index) => {
    params.append(`publishedfileids[${index}]`, id)
  })

  const res = await fetch(`${DETAILS_URL}?${params}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  }).catch((err: unknown) => {
    throw new SteamApiError('Steam GetDetails failed', { cause: err })
  })

  if (!res.ok) {
    throw new SteamApiError(`Steam GetDetails failed: ${res.status}`)
  }

  return res.json()
}

const fetchDetailsChunk = async (workshopIds: string[]) => {
  const parsed = detailsResponseSchema.safeParse(
    await requestDetails(workshopIds)
  )

  if (!parsed.success) {
    throw new SteamApiError('Unexpected Steam GetDetails response')
  }

  return parsed.data.response.publishedfiledetails
}

// Before: ['3070284539', '1']
// After: Map { '3070284539' => { title: 'de_train', imageUrls: ['https://…'], rating: 4.5 } }
// Removed or private items are left out, so the map can be smaller than the input
export const fetchWorkshopMaps = async (
  workshopIds: string[]
): Promise<Map<string, WorkshopMap>> => {
  const chunks = await Promise.all(
    toChunks(workshopIds, MAX_IDS_PER_CALL).map(fetchDetailsChunk)
  )

  return new Map(
    chunks.flat().flatMap(item =>
      item.result === RESULT_OK
        ? [
            [
              item.publishedfileid,
              {
                title: item.title || null,
                imageUrls: toImageUrls(item),
                rating: toRating(item.vote_data)
              }
            ]
          ]
        : []
    )
  )
}
