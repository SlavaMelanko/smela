export const MapSort = {
  Recent: 'recent',
  MostPlayed: 'mostPlayed',
  TopRated: 'topRated'
}

export const MapPeriod = {
  Month: 'month',
  Quarter: 'quarter',
  Year: 'year',
  All: 'all'
}

const DAY_MS = 24 * 60 * 60 * 1000

const periodDays = {
  [MapPeriod.Month]: 30,
  [MapPeriod.Quarter]: 90,
  [MapPeriod.Year]: 365
}

// Returns null for all time
export const periodStart = (period, now = Date.now()) =>
  periodDays[period] ? new Date(now - periodDays[period] * DAY_MS) : null

const compareBy = {
  // Plays are already limited to the selected period
  [MapSort.MostPlayed]: (a, b) => b.playedAt.length - a.playedAt.length,
  [MapSort.TopRated]: (a, b) => (b.rating ?? -1) - (a.rating ?? -1)
}

// Maps come newest first, so the most recent order is the given one. Other
// sorts keep the recent order between equal values, and top rated puts
// unrated maps last
export const sortMaps = (maps, sort) =>
  compareBy[sort] ? maps.toSorted(compareBy[sort]) : maps
