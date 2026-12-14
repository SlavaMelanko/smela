import type { matchesTable, matchPlayersTable } from '../../schema'

type MatchRecord = typeof matchesTable.$inferSelect
type MatchPlayerRecord = typeof matchPlayersTable.$inferSelect

// Standard stats only: the fields the feed card shows. Advanced stats (multi-kills, utility) get their own query
export type StandardMatchPlayer = Pick<
  MatchPlayerRecord,
  | 'steamId'
  | 'nickname'
  | 'side'
  | 'kills'
  | 'deaths'
  | 'assists'
  | 'damage'
  | 'headshotKills'
  | 'mvps'
>

export type Match = Pick<
  MatchRecord,
  | 'id'
  | 'mapName'
  | 'workshopId'
  | 'mode'
  | 'ctScore'
  | 'tScore'
  | 'startedAt'
  | 'endedAt'
>

export interface StandardMatch extends Match {
  players: StandardMatchPlayer[]
}
