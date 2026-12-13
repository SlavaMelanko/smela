import { pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

import { usersTable } from './users'

export const steamAccountsTable = pgTable('steam_accounts', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => usersTable.id, { onDelete: 'cascade' }),
  steamId: varchar('steam_id', { length: 20 }).notNull().unique(),
  personaName: varchar('persona_name', { length: 255 }).notNull(),
  // Medium and full avatar URLs are derived from the hash
  avatarHash: varchar('avatar_hash', { length: 40 }).notNull(),
  // Missing when the Steam profile is private
  accountCreatedAt: timestamp('account_created_at', { withTimezone: true }),
  connectedAt: timestamp('connected_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  syncedAt: timestamp('synced_at', { withTimezone: true })
    .notNull()
    .defaultNow()
})
