import { MapPeriod, MapSort } from '@smela/contracts'

import { days } from '@/utils/chrono'

export interface MapPlayView {
  matchId: string | null // missing for legacy plays
  playedAt: Date
}

export interface MapView {
  name: string
  workshopId: string | null
  title: string | null
  imageUrls: string[]
  rating: number | null
  plays: MapPlayView[]
}

export interface MapFilter {
  search?: string
  period: MapPeriod
  sort: MapSort
}

const periodDays: Partial<Record<MapPeriod, number>> = {
  [MapPeriod.Month]: 30,
  [MapPeriod.Quarter]: 90,
  [MapPeriod.Year]: 365
}

// Case, spaces, and separators are ignored, so 'dust 2' finds 'de_dust2'
// Before: 'Dust 2 - Wingman'
// After: 'dust2wingman'
const toSearchKey = (text: string) =>
  text.toLowerCase().replaceAll(/[^\p{L}\p{N}]/gu, '')

// Returns a test for a map's names, or null when there is nothing to search
// for, such as a search without letters or digits
export const toMapSearch = (search?: string) => {
  const searchKey = search ? toSearchKey(search) : ''

  if (!searchKey) {
    return null
  }

  return (...names: (string | null)[]) =>
    names.some(name => name && toSearchKey(name).includes(searchKey))
}

const compareBy: Partial<Record<MapSort, (a: MapView, b: MapView) => number>> =
  {
    // Plays are already limited to the selected period
    [MapSort.MostPlayed]: (a, b) => b.plays.length - a.plays.length,
    [MapSort.TopRated]: (a, b) => (b.rating ?? -1) - (a.rating ?? -1)
  }

// Maps come in the order of their last play, which is the recent sort. Other
// sorts keep that order between equal values, and top rated puts unrated maps
// last. The period limits plays, not maps, so a map played earlier stays
// listed without plays
export const toMapList = (
  maps: MapView[],
  { search, period, sort }: MapFilter,
  now = Date.now()
): MapView[] => {
  const matchesSearch = toMapSearch(search)
  const periodLength = periodDays[period]
  const since = periodLength ? new Date(now - days(periodLength)) : null

  const list = maps
    .filter(map => !matchesSearch || matchesSearch(map.title, map.name))
    .map(map =>
      since
        ? { ...map, plays: map.plays.filter(play => play.playedAt >= since) }
        : map
    )
  const compare = compareBy[sort]

  return compare ? list.sort(compare) : list
}
