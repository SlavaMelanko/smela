import { toMap } from '../matches'

// Maps and their plays come newest first. Only plays since the start of the
// period stay, if there is one. Our own rating, when a map has one, wins over
// the workshop one
// Before: { maps: [{ name: 'de_dust2', workshopId: null, plays: [{ matchId: 'm1', playedAt: '2026-12-12T14:12:00Z' }] }] }
// After: [{ key: 'de_dust2', id: 'de_dust2', playedAt: ['2026-12-12T14:12:00Z'] }]
export const toMaps = (response, { workshopMaps = {}, since = null } = {}) =>
  response.maps.map(({ name, workshopId, rating, plays }) => ({
    key: workshopId ?? name,
    ...toMap({ mapName: name, workshopId }, workshopMaps),
    ...(rating != null && { rating }),
    playedAt: plays
      .map(play => play.playedAt)
      .filter(playedAt => !since || new Date(playedAt) >= since)
  }))
