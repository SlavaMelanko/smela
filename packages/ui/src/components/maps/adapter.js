import { toMapName, toWorkshopUrl } from '../matches/match'

// The API filters, sorts, and adds the cached Steam details, so the list only
// needs display fields. A workshop remake can share a name with an official
// map, so the workshop id tells them apart
// Before: { maps: [{ name: 'de_basalt', workshopId: '1', title: 'Basalt', imageUrls: ['a'], rating: 4.5, plays: [{ matchId: 'm1', playedAt: '2026-12-12T14:12:00Z' }] }] }
// After: [{ key: '1', id: 'de_basalt', name: 'Basalt', url: 'https://…?id=1', imageUrls: ['a'], rating: 4.5, plays: [{ matchId: 'm1', playedAt: '2026-12-12T14:12:00Z' }] }]
export const toMaps = response =>
  response.maps.map(
    ({ name, workshopId, title, imageUrls, rating, plays }) => ({
      key: workshopId ?? name,
      id: name,
      name: toMapName(title || name),
      url: toWorkshopUrl(workshopId),
      imageUrls,
      rating,
      plays
    })
  )
