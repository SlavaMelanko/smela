import type { matchesTable, matchPlayersTable } from '../schema'

type NewMatch = typeof matchesTable.$inferInsert
type NewMatchPlayer = Omit<
  typeof matchPlayersTable.$inferInsert,
  'matchId' | 'gameUserId'
>

export interface MatchReport {
  match: NewMatch
  players: NewMatchPlayer[]
}

// Add to an account id to get the SteamID64
const STEAM_ID_BASE = 76561197960265728n

const SIDE = { T: 2, CT: 3 } as const

// The report wraps long lines, so any whitespace can be a line break
const MAP_LINE =
  /^`([^`]+)` \((\w+),\s+(?:ended|draw)\s+(\d+):(\d+)\s+after\s+\d+\s+min,\s+\d+\s+rounds,\s+(\d+):(\d+)\s+to\s+(\d+):(\d+)\s+UTC\)/m

const toSteamId = (accountId: string) =>
  accountId === '0' ? null : String(BigInt(accountId) + STEAM_ID_BASE)

// A dash means the report has no total, same as 0
const toNumber = (cell: string) => (cell === '-' ? 0 : Number(cell))

const toDate = (day: string, hour: string, minute: string) =>
  new Date(
    `${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6, 8)}T${hour.padStart(2, '0')}:${minute}:00Z`
  )

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map(cell => cell.trim())

// Final totals come from the last stats table in the report
const findStatsTable = (markdown: string) => {
  const heading = markdown.indexOf('## Player stats (all rounds)')
  const start = heading === -1 ? markdown.indexOf('## Player stats') : heading

  if (start === -1) {
    throw new Error('Player stats table not found')
  }

  const lines = markdown
    .slice(start)
    .split('\n')
    .filter(line => line.startsWith('|'))

  const [header, , ...rows] = lines

  if (!header || rows.length === 0) {
    throw new Error('Player stats table is empty')
  }

  const columns = splitRow(header)

  return rows.map(row => {
    const cells = splitRow(row)

    return Object.fromEntries(columns.map((name, i) => [name, cells[i] ?? '']))
  })
}

const parsePlayer = (row: Record<string, string>): NewMatchPlayer => {
  const side = SIDE[row['Team'] as keyof typeof SIDE]

  if (!side) {
    throw new Error(`Unknown team "${row['Team']}" for ${row['Name']}`)
  }

  const kills = toNumber(row['kills'])

  return {
    side,
    steamId: toSteamId(row['Account ID']),
    nickname: row['Name'],
    kills,
    deaths: toNumber(row['deaths']),
    assists: toNumber(row['assists']),
    damage: Math.round(toNumber(row['dmg'])),
    headshotKills: Math.round((toNumber(row['hsp']) * kills) / 100),
    mvps: toNumber(row['mvp']),
    enemiesFlashed: toNumber(row['ef']),
    utilityDamage: toNumber(row['ud']),
    rounds3k: toNumber(row['3k']),
    rounds4k: toNumber(row['4k']),
    rounds5k: toNumber(row['5k']),
    clutchKills: toNumber(row['clutchk']),
    firstKills: toNumber(row['firstk']),
    pistolKills: toNumber(row['pistolk']),
    sniperKills: toNumber(row['sniperk']),
    blindKills: toNumber(row['blindk']),
    bombKills: toNumber(row['bombk']),
    fireDamage: toNumber(row['firedmg']),
    uniqueKills: toNumber(row['uniquek']),
    dinks: toNumber(row['dinks']),
    chickenKills: toNumber(row['chickenk'])
  }
}

/**
 * Turn a log parser report into rows for the match tables
 *
 * The report date comes from its title, for example `# 20261212_123117_utc`.
 * The score is CT:T, as the sides were at the end of the match
 */
export const parseMatchReport = (markdown: string): MatchReport => {
  const day = /^# (\d{8})_/m.exec(markdown)?.[1]
  const map = MAP_LINE.exec(markdown)

  if (!day || !map) {
    throw new Error('Report title or map line not found')
  }

  const [
    ,
    mapName,
    mode,
    ctScore,
    tScore,
    startHour,
    startMin,
    endHour,
    endMin
  ] = map as unknown as string[]

  const startedAt = toDate(day, startHour, startMin)
  const endedAt = toDate(day, endHour, endMin)

  // The match ran past midnight
  if (endedAt < startedAt) {
    endedAt.setUTCDate(endedAt.getUTCDate() + 1)
  }

  const workshopId = /Workshop ID:\s*\[(\d+)\]/.exec(markdown)?.[1]

  return {
    match: {
      mapName,
      workshopId: workshopId ? Number(workshopId) : null,
      mode,
      startedAt,
      endedAt,
      ctScore: Number(ctScore),
      tScore: Number(tScore)
    },
    players: findStatsTable(markdown).map(parsePlayer)
  }
}
