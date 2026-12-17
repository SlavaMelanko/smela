import type { WorkshopMap } from '@/services/steam'

import { matchRepo } from '@/data'
import { logger } from '@/logging'
import {
  buildAvatarUrl,
  fetchAvatarHashes,
  fetchWorkshopMaps
} from '@/services/steam'

export const getStandardTeamMatches = async (teamId: string) => ({
  matches: await matchRepo.findStandardTeamMatches(teamId)
})

// Separate from the matches feed, so a Steam failure never breaks the feed.
// Avatars are best effort: on a Steam failure the players keep their initials
// Before: ['7656…01', '7656…02']
// After: { avatars: { '7656…01': 'https://avatars.steamstatic.com/abc_medium.jpg' } }
export const getTeamMatchAvatars = async (teamId: string) => {
  const steamIds = await matchRepo.findTeamMatchSteamIds(teamId)

  if (steamIds.length === 0) {
    return { avatars: {} }
  }

  const hashes = await fetchAvatarHashes(steamIds).catch((err: unknown) => {
    logger.warn({ err, teamId }, 'Steam avatars unavailable')

    return new Map<string, string>()
  })

  return {
    avatars: Object.fromEntries(
      [...hashes].map(([steamId, hash]) => [
        steamId,
        buildAvatarUrl(hash, 'medium')
      ])
    )
  }
}

// Same follow-up pattern as avatars. Official maps are not on the workshop,
// so they keep their letters and id, and so does every map on a Steam failure
// Before: ['3070284539']
// After: { maps: { '3070284539': { title: 'Basalt', imageUrl: 'https://…', rating: 4 } } }
export const getTeamMatchMaps = async (teamId: string) => {
  const workshopIds = await matchRepo.findTeamMatchWorkshopIds(teamId)

  if (workshopIds.length === 0) {
    return { maps: {} }
  }

  const maps = await fetchWorkshopMaps(workshopIds).catch((err: unknown) => {
    logger.warn({ err, teamId }, 'Steam workshop maps unavailable')

    return new Map<string, WorkshopMap>()
  })

  return { maps: Object.fromEntries(maps) }
}
