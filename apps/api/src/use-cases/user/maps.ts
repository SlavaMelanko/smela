import type { MapPlay } from '@/data'

import { mapRepo } from '@/data'
import legacyMaps from '@/data/legacy-maps.json'

import type { MapFilter, MapView } from './map-list'

import { toMapList } from './map-list'
import { loadWorkshopMaps, refreshWorkshopMaps } from './workshop-maps'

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

// A map with its own rating, like a legacy one, keeps it even when it is null.
// Otherwise the rating comes from Steam
type SourceMap = Omit<MapView, 'title' | 'imageUrls' | 'rating'> & {
  rating?: number | null
}

// Adds the cached Steam details, then filters and sorts
const toMapListResponse = async (maps: SourceMap[], filter: MapFilter) => {
  const { workshopMaps, stale } = await loadWorkshopMaps(
    maps.flatMap(map => (map.workshopId ? [map.workshopId] : []))
  )

  const views = maps.map(({ rating, ...map }): MapView => {
    const workshopMap = map.workshopId
      ? workshopMaps.get(map.workshopId)
      : undefined

    return {
      ...map,
      title: workshopMap?.title ?? null,
      imageUrls: workshopMap?.imageUrls ?? [],
      rating: rating === undefined ? (workshopMap?.rating ?? null) : rating
    }
  })

  return { maps: toMapList(views, filter), stale }
}

export const getTeamMaps = async (teamId: string, filter: MapFilter) =>
  toMapListResponse(toTeamMaps(await mapRepo.findTeamMapPlays(teamId)), filter)

// Plays from the old desktop app: no matches, and our own rating per map
export const getLegacyMaps = async (filter: MapFilter) =>
  toMapListResponse(
    legacyMaps.maps.map(map => ({
      name: map.name,
      workshopId: map.workshopId,
      rating: map.rating ?? null,
      plays: map.plays.map(play => ({
        matchId: play.matchId,
        playedAt: new Date(play.playedAt)
      }))
    })),
    filter
  )

export const refreshTeamWorkshopMaps = async (teamId: string) =>
  refreshWorkshopMaps(await mapRepo.findTeamWorkshopIds(teamId), teamId)

export const refreshLegacyWorkshopMaps = async (teamId: string) =>
  refreshWorkshopMaps(
    legacyMaps.maps.map(map => map.workshopId),
    teamId
  )
