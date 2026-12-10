import type { Database, SteamAccount } from '@/data'

import { db, steamAccountRepo, userRepo } from '@/data'
import { env } from '@/env'
import { AppError, ErrorCode } from '@/errors'
import { TokenType } from '@/security/token'
import {
  buildAuthUrl,
  buildAvatarUrl,
  buildProfileUrl,
  fetchProfile,
  verifyAssertion
} from '@/services/steam'

import {
  consumeOneTimeToken,
  issueOneTimeToken,
  validateOneTimeToken
} from '../tokens'

const NAME_MAX_LENGTH = 100

const toSteamView = (account: SteamAccount) => ({
  steamId: account.steamId,
  personaName: account.personaName,
  avatarUrl: buildAvatarUrl(account.avatarHash),
  profileUrl: buildProfileUrl(account.steamId),
  accountCreatedAt: account.accountCreatedAt,
  connectedAt: account.connectedAt,
  syncedAt: account.syncedAt
})

// Steam has a single free-text name: first word is the first name, the rest is the last name
const splitRealName = (realName: string) => {
  const [firstName, ...rest] = realName.trim().split(/\s+/)

  return {
    firstName: firstName.slice(0, NAME_MAX_LENGTH),
    lastName: rest.join(' ').slice(0, NAME_MAX_LENGTH) || undefined
  }
}

// Fills the names only when the user has none, never overwrites
const fillNamesFromSteam = async (
  userId: string,
  realName: string | undefined,
  tx: Database
) => {
  const user = await userRepo.findById(userId, tx)

  if (!realName?.trim() || user?.firstName || user?.lastName) {
    return
  }

  await userRepo.update(userId, splitRealName(realName), tx)
}

const validateConnectState = async (state: string) => {
  try {
    return await validateOneTimeToken(state, TokenType.SteamConnect)
  } catch (err) {
    // Only token problems mean a bad state, anything else (database) is a real failure
    throw err instanceof AppError
      ? new AppError(ErrorCode.SteamConnectInvalidState)
      : err
  }
}

export const getSteamAccount = async (userId: string) => {
  const account = await steamAccountRepo.findByUserId(userId)

  return { steam: account ? toSteamView(account) : null }
}

// Silent refresh: the Steam ID is already ours, and the profile lookup needs no Steam sign-in
export const syncSteamAccount = async (userId: string) => {
  const account = await steamAccountRepo.findByUserId(userId)

  if (!account) {
    throw new AppError(ErrorCode.NotFound, 'Steam account is not connected')
  }

  const profile = await fetchProfile(account.steamId)

  const synced = await steamAccountRepo.sync({
    userId,
    steamId: account.steamId,
    personaName: profile.personaName,
    avatarHash: profile.avatarHash,
    accountCreatedAt: profile.accountCreatedAt
  })

  return { steam: toSteamView(synced) }
}

export const disconnectSteam = async (userId: string) => {
  await steamAccountRepo.delete(userId)
}

export const startSteamConnect = async (userId: string) => {
  // Fail before sending the user to Steam, not after they signed in there
  if (!env.STEAM_WEB_API_KEY) {
    throw new AppError(
      ErrorCode.SteamConnectFailed,
      'STEAM_WEB_API_KEY is not set'
    )
  }

  const state = await issueOneTimeToken(userId, TokenType.SteamConnect)

  return { url: buildAuthUrl(state) }
}

export const completeSteamConnect = async (
  state: string,
  query: Record<string, string>
) => {
  const { id: tokenId, userId } = await validateConnectState(state)

  const steamId = await verifyAssertion(query, state)

  if (!steamId) {
    throw new AppError(ErrorCode.SteamConnectInvalidState, 'Invalid assertion')
  }

  const linked = await steamAccountRepo.findBySteamId(steamId)

  if (linked && linked.userId !== userId) {
    throw new AppError(ErrorCode.SteamAccountAlreadyLinked)
  }

  const profile = await fetchProfile(steamId)

  await db.transaction(async tx => {
    await consumeOneTimeToken(tokenId, tx)
    await steamAccountRepo.sync(
      {
        userId,
        steamId,
        personaName: profile.personaName,
        avatarHash: profile.avatarHash,
        accountCreatedAt: profile.accountCreatedAt
      },
      tx
    )
    await fillNamesFromSteam(userId, profile.realName, tx)
  })
}
