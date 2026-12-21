import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  mock
} from 'bun:test'

import type {
  RefreshToken,
  refreshTokenRepo,
  teamRepo,
  User,
  userRepo,
  UserTeamInfo,
  UserTeamInvite
} from '@/data'

import { buildUser, ModuleMocker, testUuids } from '@/__tests__'
import { ErrorCode } from '@/errors'
import { verifyJwt } from '@/security/jwt'
import { hashToken } from '@/security/token'
import { Role, UserStatus } from '@/types'
import { minute, nowMinus } from '@/utils/chrono'

import { refreshAuthTokens } from '../refresh-token'

describe('refreshAuthTokens', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const mockRefreshToken = 'valid_refresh_token_123'
  let storedTokenHash: string
  let mockDeviceInfo: { ipAddress: string; userAgent: string }

  let mockUser: User
  let mockUserRepo: any
  let mockStoredToken: RefreshToken
  let mockRefreshTokenRepo: any
  let mockDb: any

  let mockLogger: any
  let mockResolvePermissions: any

  beforeAll(async () => {
    storedTokenHash = await hashToken(mockRefreshToken)
  })

  beforeEach(async () => {
    mockDeviceInfo = {
      ipAddress: '192.168.1.1',
      userAgent: 'Mozilla/5.0 (Test)'
    }

    mockUser = buildUser({ email: 'test@example.com' })
    mockUserRepo = {
      findById: mock(async () => mockUser)
    } satisfies Partial<typeof userRepo>
    mockStoredToken = {
      id: 1,
      userId: testUuids.USER_1,
      tokenHash: storedTokenHash,
      ipAddress: '192.168.1.1',
      userAgent: 'Mozilla/5.0 (Test)',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      revokedAt: null,
      createdAt: new Date('2024-01-01')
    }
    mockRefreshTokenRepo = {
      findByHash: mock(async (tokenHash: string) =>
        tokenHash === mockStoredToken.tokenHash ? mockStoredToken : undefined
      ),
      create: mock(async () => 1),
      revokeByHash: mock(async () => true),
      revokeByUserId: mock(async () => {})
    } satisfies Partial<typeof refreshTokenRepo>
    mockDb = {
      transaction: mock(
        async <T>(callback: (tx: any) => Promise<T>): Promise<T> => {
          const mockTx = Symbol('transaction')

          return callback(mockTx)
        }
      )
    }

    await moduleMocker.mock('@/data', () => ({
      db: mockDb,
      userRepo: mockUserRepo,
      refreshTokenRepo: mockRefreshTokenRepo,
      teamRepo: {
        findUserTeams: mock(async (): Promise<UserTeamInfo[]> => []),
        findUserInvites: mock(async (): Promise<UserTeamInvite[]> => [])
      } satisfies Partial<typeof teamRepo>
    }))

    mockLogger = {
      warn: mock(() => {})
    }

    await moduleMocker.mock('@/logging', () => ({
      logger: mockLogger
    }))

    mockResolvePermissions = mock(async () => undefined)

    await moduleMocker.mock('../../resolve-permissions', () => ({
      resolvePermissionList: mockResolvePermissions
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('returns new access token, refresh token, and permissions for valid refresh token', async () => {
    const result = await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      mockDeviceInfo
    )

    expect(result.data.accessToken).toEqual(expect.any(String))
    expect(result.data.permissions).toBeUndefined()
    expect(result.refreshToken).toEqual(expect.any(String))
    expect(result.data.user).toEqual(mockUser)
  })

  it('rejects a plain user when adminOnly is set', async () => {
    await expect(
      refreshAuthTokens(
        { refreshToken: mockRefreshToken, adminOnly: true },
        mockDeviceInfo
      )
    ).rejects.toMatchObject({ code: ErrorCode.InvalidRefreshToken })
  })

  it('refreshes an admin when adminOnly is set', async () => {
    mockUser = { ...mockUser, role: Role.Admin }

    const result = await refreshAuthTokens(
      { refreshToken: mockRefreshToken, adminOnly: true },
      mockDeviceInfo
    )
    expect(result.data.user.role).toBe(Role.Admin)
  })

  it('revokes old refresh token after successful refresh', async () => {
    await refreshAuthTokens({ refreshToken: mockRefreshToken }, mockDeviceInfo)

    expect(mockRefreshTokenRepo.revokeByHash).toHaveBeenCalledTimes(1)
    expect(mockRefreshTokenRepo.revokeByHash).toHaveBeenCalledWith(
      storedTokenHash,
      expect.any(Symbol)
    )
  })

  it('stores only the hash of the new refresh token with device info', async () => {
    const result = await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      mockDeviceInfo
    )

    expect(mockRefreshTokenRepo.create).toHaveBeenCalledTimes(1)
    expect(mockRefreshTokenRepo.create).toHaveBeenCalledWith(
      {
        userId: mockUser.id,
        tokenHash: await hashToken(result.refreshToken),
        ipAddress: mockDeviceInfo.ipAddress,
        userAgent: mockDeviceInfo.userAgent,
        expiresAt: expect.any(Date)
      },
      expect.any(Symbol)
    )
  })

  it('uses transaction for token rotation', async () => {
    await refreshAuthTokens({ refreshToken: mockRefreshToken }, mockDeviceInfo)

    expect(mockDb.transaction).toHaveBeenCalledTimes(1)
    expect(mockDb.transaction).toHaveBeenCalledWith(expect.any(Function))
  })

  it('creates new tokens before revoking old token', async () => {
    const callOrder: string[] = []

    mockRefreshTokenRepo.create.mockImplementation(async () => {
      callOrder.push('create')

      return 1
    })

    mockRefreshTokenRepo.revokeByHash.mockImplementation(async () => {
      callOrder.push('revoke')

      return true
    })

    await refreshAuthTokens({ refreshToken: mockRefreshToken }, mockDeviceInfo)

    expect(callOrder).toEqual(['create', 'revoke'])
  })

  it('throws MissingRefreshToken when token is empty string', async () => {
    await expect(
      refreshAuthTokens({ refreshToken: '' }, mockDeviceInfo)
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.MissingRefreshToken
    })
  })

  it('throws MissingRefreshToken when token is null', async () => {
    await expect(
      refreshAuthTokens({ refreshToken: null as any }, mockDeviceInfo)
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.MissingRefreshToken
    })
  })

  it('throws MissingRefreshToken when token is undefined', async () => {
    await expect(
      refreshAuthTokens({ refreshToken: undefined }, mockDeviceInfo)
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.MissingRefreshToken
    })
  })

  it('throws InvalidRefreshToken when token is not found in database', async () => {
    mockRefreshTokenRepo.findByHash.mockImplementation(async () => null)

    const input = { refreshToken: mockRefreshToken }
    await expect(
      refreshAuthTokens(input, mockDeviceInfo)
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.InvalidRefreshToken
    })
  })

  it('hashes refresh token before lookup', async () => {
    await refreshAuthTokens({ refreshToken: mockRefreshToken }, mockDeviceInfo)

    expect(mockRefreshTokenRepo.findByHash).toHaveBeenCalledWith(
      storedTokenHash
    )
  })

  it('throws InvalidRefreshToken when token hash does not match', async () => {
    const input = { refreshToken: 'unknown_refresh_token' }
    await expect(
      refreshAuthTokens(input, mockDeviceInfo)
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.InvalidRefreshToken
    })
  })

  it('throws RefreshTokenRevoked when token has revokedAt timestamp', async () => {
    mockRefreshTokenRepo.findByHash.mockImplementation(async () => ({
      ...mockStoredToken,
      revokedAt: new Date('2024-01-15')
    }))

    const input = { refreshToken: mockRefreshToken }
    await expect(
      refreshAuthTokens(input, mockDeviceInfo)
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.RefreshTokenRevoked
    })
  })

  it('throws RefreshTokenRevoked when a concurrent refresh already rotated the token', async () => {
    mockRefreshTokenRepo.revokeByHash.mockImplementation(async () => false)

    const error = await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      mockDeviceInfo
    ).catch((error: unknown) => error)

    expect(error).toMatchObject({ code: ErrorCode.RefreshTokenRevoked })
  })

  it('keeps other sessions when a token is replayed within the grace period', async () => {
    mockRefreshTokenRepo.findByHash.mockImplementation(async () => ({
      ...mockStoredToken,
      revokedAt: new Date()
    }))

    const error = await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      mockDeviceInfo
    ).catch((error: unknown) => error)

    expect(error).toMatchObject({ code: ErrorCode.RefreshTokenRevoked })
    expect(mockRefreshTokenRepo.revokeByUserId).not.toHaveBeenCalled()
  })

  it('revokes all user sessions when a token is replayed after the grace period', async () => {
    mockRefreshTokenRepo.findByHash.mockImplementation(async () => ({
      ...mockStoredToken,
      revokedAt: nowMinus(minute())
    }))

    const error = await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      mockDeviceInfo
    ).catch((error: unknown) => error)

    expect(error).toMatchObject({ code: ErrorCode.RefreshTokenRevoked })
    expect(mockRefreshTokenRepo.revokeByUserId).toHaveBeenCalledWith(
      mockStoredToken.userId
    )
  })

  it('checks revoked status before expiration', async () => {
    const pastDate = new Date('2023-01-01')
    mockRefreshTokenRepo.findByHash.mockImplementation(async () => ({
      ...mockStoredToken,
      revokedAt: new Date('2024-01-15'),
      expiresAt: pastDate
    }))

    const input = { refreshToken: mockRefreshToken }
    await expect(
      refreshAuthTokens(input, mockDeviceInfo)
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.RefreshTokenRevoked
    })
  })

  it('throws RefreshTokenExpired when token has expired', async () => {
    const pastDate = new Date('2023-01-01')
    mockRefreshTokenRepo.findByHash.mockImplementation(async () => ({
      ...mockStoredToken,
      expiresAt: pastDate
    }))

    const input = { refreshToken: mockRefreshToken }
    await expect(
      refreshAuthTokens(input, mockDeviceInfo)
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.RefreshTokenExpired
    })
  })

  it('considers token expired at exact expiration time', async () => {
    const now = new Date()
    mockRefreshTokenRepo.findByHash.mockImplementation(async () => ({
      ...mockStoredToken,
      expiresAt: new Date(now.getTime() - 1)
    }))

    const input = { refreshToken: mockRefreshToken }
    await expect(
      refreshAuthTokens(input, mockDeviceInfo)
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.RefreshTokenExpired
    })
  })

  it('throws InvalidRefreshToken when user does not exist', async () => {
    mockUserRepo.findById.mockImplementation(async () => null)

    const input = { refreshToken: mockRefreshToken }
    await expect(
      refreshAuthTokens(input, mockDeviceInfo)
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.InvalidRefreshToken
    })
  })

  it.each([UserStatus.Suspended, UserStatus.Archived])(
    'throws InvalidRefreshToken when user is %s',
    async status => {
      const blockedUser = { ...mockUser, status }
      mockUserRepo.findById.mockImplementation(async () => blockedUser)

      const input = { refreshToken: mockRefreshToken }
      await expect(
        refreshAuthTokens(input, mockDeviceInfo)
      ).rejects.toMatchObject({
        name: 'AppError',
        code: ErrorCode.InvalidRefreshToken
      })
    }
  )

  it('refreshes tokens for new user', async () => {
    const newUser = { ...mockUser, status: UserStatus.New }
    mockUserRepo.findById.mockImplementation(async () => newUser)

    const result = await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      mockDeviceInfo
    )
    expect(result.data.user.status).toBe(UserStatus.New)
  })

  it('logs warning when IP address changes', async () => {
    const changedDeviceInfo = { ...mockDeviceInfo, ipAddress: '10.0.0.1' }

    await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      changedDeviceInfo
    )

    expect(mockLogger.warn).toHaveBeenCalledTimes(1)
    expect(mockLogger.warn).toHaveBeenCalledWith(
      {
        userId: mockUser.id,
        oldIp: '192.168.1.1',
        newIp: '10.0.0.1',
        oldUserAgent: 'Mozilla/5.0 (Test)',
        newUserAgent: 'Mozilla/5.0 (Test)'
      },
      'Device change detected during token refresh'
    )
  })

  it('logs warning when User-Agent changes', async () => {
    const changedDeviceInfo = { ...mockDeviceInfo, userAgent: 'Chrome/91.0' }

    await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      changedDeviceInfo
    )

    expect(mockLogger.warn).toHaveBeenCalledTimes(1)
  })

  it('logs warning when both IP and User-Agent change', async () => {
    const changedDeviceInfo = {
      ipAddress: '10.0.0.1',
      userAgent: 'Chrome/91.0'
    }

    await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      changedDeviceInfo
    )

    expect(mockLogger.warn).toHaveBeenCalledTimes(1)
  })

  it('does not log warning when device info matches', async () => {
    await refreshAuthTokens({ refreshToken: mockRefreshToken }, mockDeviceInfo)

    expect(mockLogger.warn).not.toHaveBeenCalled()
  })

  it('does not block request when device changes', async () => {
    const changedDeviceInfo = {
      ipAddress: '10.0.0.1',
      userAgent: 'Chrome/91.0'
    }

    const result = await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      changedDeviceInfo
    )

    expect(result.data.user).toEqual(mockUser)
    expect(result.refreshToken).toEqual(expect.any(String))
  })

  it('logs warning when stored device info is null', async () => {
    mockRefreshTokenRepo.findByHash.mockImplementation(async () => ({
      ...mockStoredToken,
      ipAddress: null,
      userAgent: null
    }))

    const changedDeviceInfo = {
      ipAddress: '10.0.0.1',
      userAgent: 'Chrome/91.0'
    }

    await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      changedDeviceInfo
    )

    expect(mockLogger.warn).toHaveBeenCalledTimes(1)
  })

  it('signs an access token with user claims', async () => {
    const result = await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      mockDeviceInfo
    )

    await expect(verifyJwt(result.data.accessToken)).resolves.toMatchObject({
      id: mockUser.id,
      email: mockUser.email,
      role: mockUser.role,
      status: mockUser.status
    })
  })

  it('signs JWT with each user role', async () => {
    const roles = [Role.User, Role.Admin, Role.Owner]

    for (const role of roles) {
      const userWithRole = { ...mockUser, role }
      mockUserRepo.findById.mockImplementation(async () => userWithRole)

      const result = await refreshAuthTokens(
        { refreshToken: mockRefreshToken },
        mockDeviceInfo
      )

      const claims = await verifyJwt(result.data.accessToken)
      expect(claims.role).toBe(role)
    }
  })

  describe('when a repository call fails', () => {
    const refresh = async () =>
      refreshAuthTokens(
        { refreshToken: mockRefreshToken },
        mockDeviceInfo
      ).catch((error: unknown) => error)

    const failures = [
      'token lookup',
      'user lookup',
      'token creation',
      'token revocation'
    ]

    failures.forEach((name, index) => {
      it(`rethrows when ${name} fails`, async () => {
        // Same order as failures
        const repoMocks = [
          mockRefreshTokenRepo.findByHash,
          mockUserRepo.findById,
          mockRefreshTokenRepo.create,
          mockRefreshTokenRepo.revokeByHash
        ]
        repoMocks[index].mockImplementation(async () => {
          throw new Error(`${name} failed`)
        })

        expect(await refresh()).toMatchObject({ message: `${name} failed` })
      })
    })

    it('does not revoke old token when new token creation fails', async () => {
      mockRefreshTokenRepo.create.mockImplementation(async () => {
        throw new Error('Token creation failed')
      })

      expect(await refresh()).toBeInstanceOf(Error)
      expect(mockRefreshTokenRepo.revokeByHash).not.toHaveBeenCalled()
    })

    it('runs failed revocation inside the transaction', async () => {
      mockRefreshTokenRepo.revokeByHash.mockImplementation(async () => {
        throw new Error('Revocation failed')
      })

      expect(await refresh()).toBeInstanceOf(Error)
      expect(mockDb.transaction).toHaveBeenCalledTimes(1)
    })
  })

  it('refreshes tokens with null IP address', async () => {
    const deviceInfoWithNullIp = {
      ipAddress: null,
      userAgent: 'Mozilla/5.0 (Test)'
    }

    const input = { refreshToken: mockRefreshToken }
    const result = await refreshAuthTokens(input, deviceInfoWithNullIp)

    expect(result).toHaveProperty('data')
    expect(result).toHaveProperty('refreshToken')
  })

  it('refreshes tokens with null User-Agent', async () => {
    const deviceInfoWithNullUserAgent = {
      ipAddress: '192.168.1.1',
      userAgent: null
    }

    const input = { refreshToken: mockRefreshToken }
    const result = await refreshAuthTokens(input, deviceInfoWithNullUserAgent)

    expect(result).toHaveProperty('data')
    expect(result).toHaveProperty('refreshToken')
  })

  it('refreshes tokens with null IP and User-Agent', async () => {
    const deviceInfoWithNulls = { ipAddress: null, userAgent: null }

    const input = { refreshToken: mockRefreshToken }
    const result = await refreshAuthTokens(input, deviceInfoWithNulls)

    expect(result).toHaveProperty('data')
    expect(result).toHaveProperty('refreshToken')
  })

  it('does not expose sensitive user fields', async () => {
    const result = await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      mockDeviceInfo
    )

    expect(result.data.user).toHaveProperty('id')
    expect(result.data.user).toHaveProperty('email')
    expect(result.data.user).toHaveProperty('firstName')
    expect(result.data.user).toHaveProperty('lastName')
    expect(result.data.user).toHaveProperty('role')
    expect(result.data.user).toHaveProperty('status')
    expect(result.data.user).not.toHaveProperty('tokenVersion')
  })

  it('returns different refresh token than input', async () => {
    const result = await refreshAuthTokens(
      { refreshToken: mockRefreshToken },
      mockDeviceInfo
    )

    expect(result.refreshToken).not.toBe(mockRefreshToken)
  })
})
