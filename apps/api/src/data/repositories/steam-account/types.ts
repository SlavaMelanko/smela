import type { steamAccountsTable } from '../../schema'

// Database type
export type SteamAccountRecord = typeof steamAccountsTable.$inferSelect

// Input type for the sync: connectedAt is kept from the first connection
export type SyncSteamAccountInput = Omit<
  typeof steamAccountsTable.$inferInsert,
  'connectedAt' | 'syncedAt'
>

// Public-facing / API-return type
export type SteamAccount = SteamAccountRecord
