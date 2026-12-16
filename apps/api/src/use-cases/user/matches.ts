import { matchRepo } from '@/data'
import { logger } from '@/logging'
import {
  buildAvatarUrl,
  fetchAvatarHashes,
  fetchWorkshopPreviews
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

// Same follow-up pattern as avatars. Official maps have no workshop image,
// so they keep their letters, and so does every map on a Steam failure
// Before: ['3070284539']
// After: { images: { '3070284539': 'https://images.steamusercontent.com/ugc/…/' } }
export const getTeamMatchMapImages = async (teamId: string) => {
  const workshopIds = await matchRepo.findTeamMatchWorkshopIds(teamId)

  if (workshopIds.length === 0) {
    return { images: {} }
  }

  const previews = await fetchWorkshopPreviews(workshopIds).catch(
    (err: unknown) => {
      logger.warn({ err, teamId }, 'Steam workshop previews unavailable')

      return new Map<string, string>()
    }
  )

  return { images: Object.fromEntries(previews) }
}
