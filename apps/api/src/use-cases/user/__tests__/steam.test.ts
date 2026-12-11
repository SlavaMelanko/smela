import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import { ModuleMocker, testUuids } from '@/__tests__'
import { ErrorCode } from '@/errors'
import { SteamApiError, SteamNotConfiguredError } from '@/services/steam/errors'

import {
  completeSteamConnect,
  startSteamConnect,
  syncSteamAccount
} from '../steam'

describe('steam', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)
  const steamId = '76561198853876250'
  const failureOf = async (call: Promise<unknown>) =>
    call.then(
      () => undefined,
      (err: unknown) => err
    )
  const profile = { personaName: 'smela', avatarHash: 'abc' }

  let mockRepo: any
  let mockDb: any
  let mockFetchProfile: any
  let mockRequireApiKey: any

  beforeEach(async () => {
    mockRepo = {
      findByUserId: mock(async () => ({ userId: testUuids.USER_1, steamId })),
      findBySteamId: mock(async () => undefined),
      update: mock(async () => ({ userId: testUuids.USER_1, steamId })),
      connect: mock(async () => ({}))
    }
    mockDb = {
      transaction: mock(async (run: (tx: object) => Promise<void>) => run({}))
    }
    mockFetchProfile = mock(async () => profile)
    mockRequireApiKey = mock(() => 'key')

    await moduleMocker.mock('@/data', () => ({
      db: mockDb,
      steamAccountRepo: mockRepo,
      userRepo: { findById: mock(async () => undefined), update: mock() }
    }))
    await moduleMocker.mock('@/services/steam', () => ({
      buildAuthUrl: mock(() => 'https://steam/login'),
      buildAvatarUrl: mock(() => 'avatar'),
      buildProfileUrl: mock(() => 'profile'),
      fetchProfile: mockFetchProfile,
      requireSteamApiKey: mockRequireApiKey,
      verifyAssertion: mock(async () => steamId),
      SteamApiError,
      SteamNotConfiguredError
    }))
    await moduleMocker.mock('../../tokens', () => ({
      consumeOneTimeToken: mock(async () => {}),
      issueOneTimeToken: mock(async () => 'state'),
      validateOneTimeToken: mock(async () => ({
        id: 'token-1',
        userId: testUuids.USER_1
      }))
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  describe('syncSteamAccount', () => {
    it('updates only the Steam account it read and clears a missing creation date', async () => {
      await syncSteamAccount(testUuids.USER_1)

      expect(mockRepo.update).toHaveBeenCalledWith(testUuids.USER_1, steamId, {
        ...profile,
        accountCreatedAt: null
      })
    })

    it('throws NotFound when the account was disconnected during the Steam request', async () => {
      mockRepo.update.mockImplementation(async () => undefined)

      expect(await failureOf(syncSteamAccount(testUuids.USER_1))).toMatchObject(
        { code: ErrorCode.NotFound }
      )
    })

    it('maps a Steam API failure to SteamConnectFailed', async () => {
      mockFetchProfile.mockImplementation(async () => {
        throw new SteamApiError('boom')
      })

      expect(await failureOf(syncSteamAccount(testUuids.USER_1))).toMatchObject(
        { code: ErrorCode.SteamConnectFailed }
      )
    })
  })

  describe('startSteamConnect', () => {
    it('returns the state next to the Steam url', async () => {
      expect(await startSteamConnect(testUuids.USER_1)).toEqual({
        url: 'https://steam/login',
        state: 'state'
      })
    })

    it('throws SteamNotConfigured when the API key is missing', async () => {
      mockRequireApiKey.mockImplementation(() => {
        throw new SteamNotConfiguredError()
      })

      expect(
        await failureOf(startSteamConnect(testUuids.USER_1))
      ).toMatchObject({ code: ErrorCode.SteamNotConfigured })
    })
  })

  describe('completeSteamConnect', () => {
    it('throws SteamAccountAlreadyLinked when another user owns the Steam ID', async () => {
      mockRepo.findBySteamId.mockImplementation(async () => ({
        userId: testUuids.USER_2
      }))

      expect(await failureOf(completeSteamConnect('state', {}))).toMatchObject({
        code: ErrorCode.SteamAccountAlreadyLinked
      })
    })

    it('maps a unique violation from a concurrent link to SteamAccountAlreadyLinked', async () => {
      mockRepo.connect.mockImplementation(async () => {
        throw Object.assign(new Error('duplicate key'), { code: '23505' })
      })

      expect(await failureOf(completeSteamConnect('state', {}))).toMatchObject({
        code: ErrorCode.SteamAccountAlreadyLinked
      })
    })
  })
})
