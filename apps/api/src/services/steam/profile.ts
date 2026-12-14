import { z } from 'zod'

import { requireSteamApiKey } from './config'
import { SteamApiError } from './errors'

const SUMMARIES_URL =
  'https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/'

const responseSchema = z.object({
  response: z.object({
    players: z.array(
      z.object({
        personaname: z.string(),
        avatarhash: z.string(),
        realname: z.string().optional(), // only when the user filled it in
        timecreated: z.number().optional() // only for public profiles
      })
    )
  })
})

export interface SteamProfile {
  personaName: string
  avatarHash: string
  realName?: string
  accountCreatedAt?: Date
}

export const fetchProfile = async (steamId: string): Promise<SteamProfile> => {
  const params = new URLSearchParams({
    key: requireSteamApiKey(),
    steamids: steamId
  })

  const res = await fetch(`${SUMMARIES_URL}?${params}`)

  if (!res.ok) {
    throw new SteamApiError(`Steam GetPlayerSummaries failed: ${res.status}`)
  }

  const parsed = responseSchema.safeParse(await res.json())
  const player = parsed.data?.response.players[0]

  if (!player) {
    throw new SteamApiError('Unexpected Steam GetPlayerSummaries response')
  }

  return {
    personaName: player.personaname,
    avatarHash: player.avatarhash,
    realName: player.realname,
    accountCreatedAt: player.timecreated
      ? new Date(player.timecreated * 1000)
      : undefined
  }
}

// Steam's limit for one GetPlayerSummaries call
const MAX_IDS_PER_CALL = 100

const avatarsResponseSchema = z.object({
  response: z.object({
    players: z.array(z.object({ steamid: z.string(), avatarhash: z.string() }))
  })
})

const toChunks = (items: string[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size)
  )

const fetchAvatarHashChunk = async (steamIds: string[]) => {
  const params = new URLSearchParams({
    key: requireSteamApiKey(),
    steamids: steamIds.join(',')
  })

  const res = await fetch(`${SUMMARIES_URL}?${params}`)

  if (!res.ok) {
    throw new SteamApiError(`Steam GetPlayerSummaries failed: ${res.status}`)
  }

  const parsed = avatarsResponseSchema.safeParse(await res.json())

  if (!parsed.success) {
    throw new SteamApiError('Unexpected Steam GetPlayerSummaries response')
  }

  return parsed.data.response.players
}

// Steam skips ids it does not know, so the map can have fewer entries than the input
export const fetchAvatarHashes = async (
  steamIds: string[]
): Promise<Map<string, string>> => {
  const chunks = await Promise.all(
    toChunks(steamIds, MAX_IDS_PER_CALL).map(fetchAvatarHashChunk)
  )

  return new Map(
    chunks.flat().map(player => [player.steamid, player.avatarhash])
  )
}
