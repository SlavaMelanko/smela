import { matchRepo } from '@/data'
import { logger } from '@/logging'
import { buildAvatarUrl, fetchAvatarHashes } from '@/services/steam'

import { toMapSearch } from './map-list'
import { loadWorkshopMaps } from './workshop-maps'

// Each match gets the cached Steam details of its map, null for official maps
// and maps not synced yet. The search finds matches by map title or name. A
// stale cache is refreshed through the maps refresh, which covers the same maps
export const getStandardTeamMatches = async (
  teamId: string,
  { search }: { search?: string } = {}
) => {
  const matches = await matchRepo.findStandardTeamMatches(teamId)
  const { workshopMaps, stale } = await loadWorkshopMaps(
    matches.flatMap(match =>
      match.workshopId ? [String(match.workshopId)] : []
    )
  )
  const matchesSearch = toMapSearch(search)

  return {
    matches: matches
      .map(match => ({
        ...match,
        workshopMap: match.workshopId
          ? (workshopMaps.get(String(match.workshopId)) ?? null)
          : null
      }))
      .filter(
        match =>
          !matchesSearch ||
          matchesSearch(match.workshopMap?.title ?? null, match.mapName)
      ),
    stale
  }
}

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
