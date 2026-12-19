import { SessionLinkConstraint } from '@smela/contracts'
import { sql } from 'drizzle-orm'
import {
  date,
  index,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar
} from 'drizzle-orm/pg-core'

import { teamsTable } from './teams'
import { usersTable } from './users'

// One per team per UTC day with matches. Matches join it through match_teams
export const sessionsTable = pgTable(
  'sessions',
  {
    id: uuid('id')
      .primaryKey()
      .$defaultFn(() => sql`uuidv7()`),
    teamId: uuid('team_id')
      .notNull()
      .references(() => teamsTable.id, { onDelete: 'cascade' }),
    // YYYY-MM-DD in UTC, the day the matches started
    date: date('date', { mode: 'string' }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow()
  },
  table => [unique('unique_team_session').on(table.teamId, table.date)]
)

export const sessionLinksTable = pgTable(
  'session_links',
  {
    id: uuid('id')
      .primaryKey()
      .$defaultFn(() => sql`uuidv7()`),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => sessionsTable.id, { onDelete: 'cascade' }),
    title: varchar('title', {
      length: SessionLinkConstraint.TITLE_MAX_LENGTH
    }).notNull(),
    url: text('url').notNull(),
    createdBy: uuid('created_by').references(() => usersTable.id, {
      onDelete: 'set null'
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow()
  },
  table => [index('session_links_session_index').on(table.sessionId)]
)
