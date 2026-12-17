import type { MapPlay } from '@/data'
import type { WorkshopMap } from '@/services/steam'

import { mapRepo } from '@/data'
import { logger } from '@/logging'
import { fetchWorkshopMaps } from '@/services/steam'

interface TeamMap {
  name: string
  workshopId: string | null
  plays: { matchId: string; playedAt: Date }[]
}

// A workshop remake can share a file name with an official map, so workshop
// maps are told apart by workshop id. Plays come newest first, so the maps
// keep the order of their last play
// Before: [{ name: 'de_dust2', matchId: 'm2' }, { name: 'de_dust2', matchId: 'm1' }]
// After: [{ name: 'de_dust2', plays: [{ matchId: 'm2' }, { matchId: 'm1' }] }]
export const toTeamMaps = (plays: MapPlay[]): TeamMap[] => {
  const maps = new Map<string, TeamMap>()

  for (const { name, workshopId, matchId, playedAt } of plays) {
    const key = workshopId ?? `official:${name}`
    const map = maps.get(key) ?? { name, workshopId, plays: [] }

    map.plays.push({ matchId, playedAt })
    maps.set(key, map)
  }

  return [...maps.values()]
}

export const getTeamMaps = async (teamId: string) => ({
  maps: toTeamMaps(await mapRepo.findTeamMapPlays(teamId))
})

// Separate from the maps list, so a Steam failure never breaks it. Official
// maps are not on the workshop, so they keep their letters and id, and so
// does every map on a Steam failure
// Before: ['3070284539']
// After: { maps: { '3070284539': { title: 'Basalt', imageUrl: 'https://…', rating: 4 } } }
export const getTeamWorkshopMaps = async (teamId: string) => {
  const workshopIds = await mapRepo.findTeamWorkshopIds(teamId)

  if (workshopIds.length === 0) {
    return { maps: {} }
  }

  const maps = await fetchWorkshopMaps(workshopIds).catch((err: unknown) => {
    logger.warn({ err, teamId }, 'Steam workshop maps unavailable')

    return new Map<string, WorkshopMap>()
  })

  return { maps: Object.fromEntries(maps) }
}
