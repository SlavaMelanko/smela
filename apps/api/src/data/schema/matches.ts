import { sql } from 'drizzle-orm'
import {
  bigint,
  index,
  integer,
  pgTable,
  primaryKey,
  smallint,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar
} from 'drizzle-orm/pg-core'

import { sessionsTable } from './sessions'
import { teamsTable } from './teams'

export const matchesTable = pgTable(
  'matches',
  {
    id: uuid('id')
      .primaryKey()
      .$defaultFn(() => sql`uuidv7()`),
    // The UI derives the display name and short code
    mapName: varchar('map_name', { length: 100 }).notNull(),
    // Missing for official maps
    workshopId: bigint('workshop_id', { mode: 'number' }),
    mode: varchar('mode', { length: 20 }).notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    endedAt: timestamp('ended_at', { withTimezone: true }).notNull(),
    // Rounds won at the end of the match
    ctScore: smallint('ct_score').notNull(),
    tScore: smallint('t_score').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow()
  },
  table => [unique('unique_match').on(table.startedAt, table.mapName)]
)

// A match can belong to more than one team
export const matchTeamsTable = pgTable(
  'match_teams',
  {
    matchId: uuid('match_id')
      .notNull()
      .references(() => matchesTable.id, { onDelete: 'cascade' }),
    teamId: uuid('team_id')
      .notNull()
      .references(() => teamsTable.id, { onDelete: 'cascade' }),
    // The team's play session for the match day. Missing for matches imported
    // before sessions existed, until an admin creates them
    sessionId: uuid('session_id').references(() => sessionsTable.id, {
      onDelete: 'set null'
    })
  },
  table => [
    primaryKey({ columns: [table.matchId, table.teamId] }),
    index('match_teams_team_index').on(table.teamId),
    index('match_teams_session_index').on(table.sessionId)
  ]
)

export const matchPlayersTable = pgTable(
  'match_players',
  {
    matchId: uuid('match_id')
      .notNull()
      .references(() => matchesTable.id, { onDelete: 'cascade' }),
    // The log userid is unique only inside one match
    gameUserId: integer('game_user_id').notNull(),
    // 2 = T, 3 = CT, at the end of the match
    side: smallint('side').notNull(),
    // SteamID64, same format as steam_accounts.steam_id. Missing for bots
    steamId: varchar('steam_id', { length: 20 }),
    nickname: varchar('nickname', { length: 255 }).notNull(),
    kills: smallint('kills').notNull(),
    deaths: smallint('deaths').notNull(),
    assists: smallint('assists').notNull(),
    damage: integer('damage').notNull(),
    // Stored as a count so HS% can be summed across matches
    headshotKills: smallint('headshot_kills').notNull(),
    mvps: smallint('mvps').notNull(),
    enemiesFlashed: smallint('enemies_flashed').notNull(),
    utilityDamage: integer('utility_damage').notNull(),
    rounds3k: smallint('rounds_3k').notNull(),
    rounds4k: smallint('rounds_4k').notNull(),
    rounds5k: smallint('rounds_5k').notNull(),
    clutchKills: smallint('clutch_kills').notNull(),
    firstKills: smallint('first_kills').notNull(),
    pistolKills: smallint('pistol_kills').notNull(),
    sniperKills: smallint('sniper_kills').notNull(),
    blindKills: smallint('blind_kills').notNull(),
    bombKills: smallint('bomb_kills').notNull(),
    fireDamage: integer('fire_damage').notNull(),
    uniqueKills: smallint('unique_kills').notNull(),
    dinks: smallint('dinks').notNull(),
    chickenKills: smallint('chicken_kills').notNull()
  },
  table => [
    primaryKey({ columns: [table.matchId, table.gameUserId] }),
    uniqueIndex('unique_match_player')
      .on(table.matchId, table.steamId)
      .where(sql`${table.steamId} is not null`),
    index('match_players_steam_index').on(table.steamId)
  ]
)
