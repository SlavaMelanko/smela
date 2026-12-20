import type { MapPlay } from '@/data'
import type { WorkshopMap } from '@/services/steam'

import { mapRepo } from '@/data'
import legacyMaps from '@/data/legacy-maps.json'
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

// Plays from the old desktop app: no matches, and our own rating per map
export const getLegacyMaps = () => legacyMaps

// The UI still shows only the cover, until it reads the cached workshop maps
type WorkshopMapView = Omit<WorkshopMap, 'imageUrls'> & {
  imageUrl: string | null
}

// Before: { title: 'Basalt', imageUrls: ['cover', 'shot'], rating: 4 }
// After: { title: 'Basalt', imageUrl: 'cover', rating: 4 }
const toWorkshopMapView = ({
  imageUrls,
  ...map
}: WorkshopMap): WorkshopMapView => ({
  ...map,
  imageUrl: imageUrls[0] ?? null
})

// Workshop details never break a maps list, so a Steam failure leaves the
// maps without them
const fetchWorkshopMapsSafely = async (
  teamId: string,
  workshopIds: string[]
): Promise<Map<string, WorkshopMapView>> => {
  if (workshopIds.length === 0) {
    return new Map()
  }

  return fetchWorkshopMaps(workshopIds).then(
    maps =>
      new Map(
        [...maps].map(([workshopId, map]) => [
          workshopId,
          toWorkshopMapView(map)
        ])
      ),
    (err: unknown) => {
      logger.warn({ err, teamId }, 'Steam workshop maps unavailable')

      return new Map<string, WorkshopMapView>()
    }
  )
}

// Separate from the maps list, so a Steam failure never breaks it. Official
// maps are not on the workshop, so they keep their letters and id, and so
// does every map on a Steam failure
// Before: ['3070284539']
// After: { maps: { '3070284539': { title: 'Basalt', imageUrl: 'https://…', rating: 4 } } }
export const getTeamWorkshopMaps = async (teamId: string) => {
  const workshopIds = await mapRepo.findTeamWorkshopIds(teamId)
  const maps = await fetchWorkshopMapsSafely(teamId, workshopIds)

  return { maps: Object.fromEntries(maps) }
}

// Legacy maps show our own rating, so the Steam one is left out
// Before: { '3329258290': { title: 'Basalt', imageUrl: 'https://…', rating: 4 } }
// After: { '3329258290': { title: 'Basalt', imageUrl: 'https://…', rating: null } }
export const getLegacyWorkshopMaps = async (teamId: string) => {
  const workshopIds = legacyMaps.maps.map(map => map.workshopId)
  const maps = await fetchWorkshopMapsSafely(teamId, workshopIds)

  return {
    maps: Object.fromEntries(
      [...maps].map(([workshopId, map]) => [
        workshopId,
        { ...map, rating: null }
      ])
    )
  }
}
