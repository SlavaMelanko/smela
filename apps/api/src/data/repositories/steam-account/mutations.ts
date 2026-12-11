import { eq, sql } from 'drizzle-orm'

import type { Database } from '../../clients'
import type {
  ConnectSteamAccountInput,
  SteamAccount,
  UpdateSteamAccountInput
} from './types'

import { db } from '../../clients'
import { steamAccountsTable } from '../../schema'

// First connection inserts, reconnect replaces the Steam account of the user
export const connectSteamAccount = async (
  input: ConnectSteamAccountInput,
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

// Never inserts: returns undefined when the user has disconnected in the meantime
export const updateSteamAccount = async (
  userId: string,
  input: UpdateSteamAccountInput,
  tx?: Database
): Promise<SteamAccount | undefined> => {
  const executor = tx || db

  const [account] = await executor
    .update(steamAccountsTable)
    .set({ ...input, syncedAt: sql`now()` })
    .where(eq(steamAccountsTable.userId, userId))
    .returning()

  return account
}

export const deleteSteamAccount = async (userId: string, tx?: Database) => {
  const executor = tx || db

  await executor
    .delete(steamAccountsTable)
    .where(eq(steamAccountsTable.userId, userId))
}
