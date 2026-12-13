import type { matchesTable, matchPlayersTable } from '../../schema'

type MatchRecord = typeof matchesTable.$inferSelect
type MatchPlayerRecord = typeof matchPlayersTable.$inferSelect

// Only the fields the feed card shows
export type MatchPlayer = Pick<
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

export interface MatchWithPlayers extends Match {
  players: MatchPlayer[]
}
