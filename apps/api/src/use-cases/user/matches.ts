import type { StandardMatch } from '@/data'

import { matchRepo } from '@/data'
import { AppError, ErrorCode } from '@/errors'
import { logger } from '@/logging'
import { buildAvatarUrl, fetchAvatarHashes } from '@/services/steam'

import { toMapSearch } from './map-list'
import { loadWorkshopMaps } from './workshop-maps'

// Each match gets the cached Steam details of its map, null for official maps
// and maps not synced yet
const addWorkshopMaps = async (matches: StandardMatch[]) => {
  const { workshopMaps, stale } = await loadWorkshopMaps(
    matches.flatMap(match =>
      match.workshopId ? [String(match.workshopId)] : []
    )
  )

  return {
    matches: matches.map(match => ({
      ...match,
      workshopMap: match.workshopId
        ? (workshopMaps.get(String(match.workshopId)) ?? null)
        : null
    })),
    stale
  }
}

// The search finds matches by map title or name. A
// stale cache is refreshed through the maps refresh, which covers the same maps
export const getStandardTeamMatches = async (
  teamId: string,
  { search }: { search?: string } = {}
) => {
  const { matches, stale } = await addWorkshopMaps(
    await matchRepo.findStandardTeamMatches(teamId)
  )
  const matchesSearch = toMapSearch(search)

  return {
    matches: matches.filter(
      match =>
        !matchesSearch ||
        matchesSearch(match.workshopMap?.title ?? null, match.mapName)
    ),
    stale
  }
}

export const getStandardTeamMatch = async (teamId: string, matchId: string) => {
  const found = await matchRepo.findStandardTeamMatch(teamId, matchId)

  if (!found) {
    throw new AppError(ErrorCode.NotFound, 'Match not found')
  }

  const {
    matches: [match]
  } = await addWorkshopMaps([found])

  return { match }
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
