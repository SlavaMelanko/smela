import { z } from 'zod'

import { env } from '@/env'
import { AppError, ErrorCode } from '@/errors'

const SUMMARIES_URL =
  'https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/'

const AVATAR_URL = 'https://avatars.steamstatic.com'
const PROFILE_URL = 'https://steamcommunity.com/profiles'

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

export const buildProfileUrl = (steamId: string) => `${PROFILE_URL}/${steamId}`

// Sizes: 32px without a suffix, 64px _medium, 184px _full
export const buildAvatarUrl = (avatarHash: string, size = 'full') =>
  `${AVATAR_URL}/${avatarHash}_${size}.jpg`

export const fetchProfile = async (steamId: string): Promise<SteamProfile> => {
  if (!env.STEAM_WEB_API_KEY) {
    throw new AppError(
      ErrorCode.SteamConnectFailed,
      'STEAM_WEB_API_KEY is not set'
    )
  }

  const params = new URLSearchParams({
    key: env.STEAM_WEB_API_KEY,
    steamids: steamId
  })

  const res = await fetch(`${SUMMARIES_URL}?${params}`)

  if (!res.ok) {
    throw new AppError(
      ErrorCode.SteamConnectFailed,
      `Steam GetPlayerSummaries failed: ${res.status}`
    )
  }

  const parsed = responseSchema.safeParse(await res.json())
  const player = parsed.data?.response.players[0]

  if (!player) {
    throw new AppError(
      ErrorCode.SteamConnectFailed,
      'Unexpected Steam GetPlayerSummaries response'
    )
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
