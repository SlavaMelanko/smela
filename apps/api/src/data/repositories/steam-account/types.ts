import type { steamAccountsTable } from '../../schema'

// Database type
export type SteamAccountRecord = typeof steamAccountsTable.$inferSelect

// Input type for connect: connectedAt is kept from the first connection
export type ConnectSteamAccountInput = Omit<
  typeof steamAccountsTable.$inferInsert,
  'connectedAt' | 'syncedAt'
>

// Input type for the refresh: the Steam ID and the owner never change
export type UpdateSteamAccountInput = Pick<
  typeof steamAccountsTable.$inferInsert,
  'personaName' | 'avatarHash' | 'accountCreatedAt'
>

// Public-facing / API-return type
export type SteamAccount = SteamAccountRecord
