import { eq, sql } from 'drizzle-orm'

import type { Database } from '../../clients'
import type { SteamAccount, SyncSteamAccountInput } from './types'

import { db } from '../../clients'
import { steamAccountsTable } from '../../schema'

// First connection inserts, reconnect refreshes the Steam data and syncedAt
export const syncSteamAccount = async (
  input: SyncSteamAccountInput,
  tx?: Database
): Promise<SteamAccount> => {
  const executor = tx || db

  const [account] = await executor
    .insert(steamAccountsTable)
    .values(input)
    .onConflictDoUpdate({
      target: steamAccountsTable.userId,
      set: {
        steamId: input.steamId,
        personaName: input.personaName,
        avatarHash: input.avatarHash,
        accountCreatedAt: input.accountCreatedAt,
        syncedAt: sql`now()`
      }
    })
    .returning()

  return account
}

export const deleteSteamAccount = async (userId: string, tx?: Database) => {
  const executor = tx || db

  await executor
    .delete(steamAccountsTable)
    .where(eq(steamAccountsTable.userId, userId))
}
