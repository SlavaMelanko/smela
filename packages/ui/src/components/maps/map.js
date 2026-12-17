export const MapSort = {
  Recent: 'recent',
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

// Maps come newest first, so the most recent order is the given one. Top rated
// puts unrated maps last and keeps the recent order between equal ratings
export const sortMaps = (maps, sort) =>
  sort === MapSort.TopRated
    ? maps.toSorted((a, b) => (b.rating ?? -1) - (a.rating ?? -1))
    : maps
