import { matchRepo } from '@/data'
import { buildAvatarUrl, fetchAvatarHashes } from '@/services/steam'

import { withSteamErrors } from './steam-errors'

export const getStandardTeamMatches = async (teamId: string) => ({
  matches: await matchRepo.findStandardTeamMatches(teamId)
})

// Separate from the matches feed, so a Steam failure never breaks the feed
// Before: ['7656…01', '7656…02']
// After: { avatars: { '7656…01': 'https://avatars.steamstatic.com/abc_medium.jpg' } }
export const getTeamMatchAvatars = async (teamId: string) => {
  const steamIds = await matchRepo.findTeamMatchSteamIds(teamId)

  if (steamIds.length === 0) {
    return { avatars: {} }
  }

  const hashes = await withSteamErrors(async () => fetchAvatarHashes(steamIds))

  return {
    avatars: Object.fromEntries(
      [...hashes].map(([steamId, hash]) => [
        steamId,
        buildAvatarUrl(hash, 'medium')
      ])
    )
  }
}
