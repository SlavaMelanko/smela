export const MapSort = {
  Recent: 'recent'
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
