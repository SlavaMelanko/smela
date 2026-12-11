import { db, steamAccountRepo } from '@/data'
import { AppError, ErrorCode } from '@/errors'
import { TokenType } from '@/security/token'
import {
  buildAuthUrl,
  fetchProfile,
  requireSteamApiKey,
  verifyAssertion
} from '@/services/steam'

import {
  consumeOneTimeToken,
  issueOneTimeToken,
  validateOneTimeToken
} from '../tokens'
import { fillMissingNames } from './names'
import { withSteamErrors } from './steam-errors'
import { toSteamView } from './steam-view'

const UNIQUE_VIOLATION = '23505'

const isUniqueViolation = (err: unknown) => {
  const { code, cause } = err as { code?: string; cause?: { code?: string } }

  return (code ?? cause?.code) === UNIQUE_VIOLATION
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

  const profile = await withSteamErrors(async () =>
    fetchProfile(account.steamId)
  )

  // Steam omits the creation date for a private profile, so clear the stored one
  const synced = await steamAccountRepo.update(userId, account.steamId, {
    personaName: profile.personaName,
    avatarHash: profile.avatarHash,
    accountCreatedAt: profile.accountCreatedAt ?? null
  })

  // Disconnected or reconnected to another Steam account while the request was in flight
  if (!synced) {
    throw new AppError(ErrorCode.NotFound, 'Steam account is not connected')
  }

  return { steam: toSteamView(synced) }
}

export const disconnectSteam = async (userId: string) => {
  await steamAccountRepo.delete(userId)
}

export const startSteamConnect = async (userId: string) => {
  // Fail before sending the user to Steam, not after they signed in there
  await withSteamErrors(requireSteamApiKey)

  const state = await issueOneTimeToken(userId, TokenType.SteamConnect)

  return { url: buildAuthUrl(state), state }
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

  const profile = await withSteamErrors(async () => fetchProfile(steamId))

  try {
    await db.transaction(async tx => {
      await consumeOneTimeToken(tokenId, tx)
      await steamAccountRepo.connect(
        {
          userId,
          steamId,
          personaName: profile.personaName,
          avatarHash: profile.avatarHash,
          accountCreatedAt: profile.accountCreatedAt ?? null
        },
        tx
      )
      await fillMissingNames(userId, profile.realName, tx)
    })
  } catch (err) {
    // Lost the race with another user who linked the same Steam ID
    throw isUniqueViolation(err)
      ? new AppError(ErrorCode.SteamAccountAlreadyLinked)
      : err
  }
}
