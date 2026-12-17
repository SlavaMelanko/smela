import { toMap } from '../matches'

// The feed is newest first, so the first match of each map is its last played.
// A workshop remake can share a file name with an official map, so workshop
// maps are told apart by workshop id
// Before: { matches: [{ mapName: 'de_dust2' }, { mapName: 'de_dust2', workshopId: 1 }, { mapName: 'de_dust2' }] }
// After: [{ key: 'de_dust2' }, { key: '1' }]
export const toMaps = (feed, { workshopMaps = {} } = {}) => {
  const maps = new Map()

  for (const match of feed.matches) {
    const key = String(match.workshopId ?? match.mapName)

    if (!maps.has(key)) {
      maps.set(key, { key, ...toMap(match, workshopMaps) })
    }
  }

  return [...maps.values()]
}
