import { toMap } from '../matches'

// Maps come newest first
// Before: { maps: [{ name: 'de_dust2', workshopId: null }, { name: 'de_dust2', workshopId: '1' }] }
// After: [{ key: 'de_dust2', id: 'de_dust2' }, { key: '1', id: 'de_dust2' }]
export const toMaps = (response, { workshopMaps = {} } = {}) =>
  response.maps.map(({ name, workshopId }) => ({
    key: workshopId ?? name,
    ...toMap({ mapName: name, workshopId }, workshopMaps)
  }))
