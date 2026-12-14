import { matchRepo } from '@/data'
import { logger } from '@/logging'
import { buildAvatarUrl, fetchAvatarHashes } from '@/services/steam'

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
