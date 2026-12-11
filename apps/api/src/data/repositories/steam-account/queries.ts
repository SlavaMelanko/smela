import { eq } from 'drizzle-orm'

import type { Database } from '../../clients'
import type { SteamAccount } from './types'

import { db } from '../../clients'
import { steamAccountsTable } from '../../schema'

export const findByUserId = async (
  userId: string,
  tx?: Database
): Promise<SteamAccount | undefined> => {
  const executor = tx || db

  const [account] = await executor
    .select()
    .from(steamAccountsTable)
    .where(eq(steamAccountsTable.userId, userId))

  return account
}

export const findBySteamId = async (
  steamId: string,
  tx?: Database
): Promise<SteamAccount | undefined> => {
  const executor = tx || db

  const [account] = await executor
    .select()
    .from(steamAccountsTable)
    .where(eq(steamAccountsTable.steamId, steamId))

  return account
}
