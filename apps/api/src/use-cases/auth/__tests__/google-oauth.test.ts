import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import type {
  AuthRecord,
  authRepo,
  rbacRepo,
  refreshTokenRepo,
  teamRepo,
  User,
  userRepo,
  UserTeamInfo,
  UserTeamInvite
} from '@/data'

import {
  buildUser,
  createTransactionMock,
  ModuleMocker,
  testUuids
} from '@/__tests__'
import { verifyJwt } from '@/security/jwt'
import { hashToken } from '@/security/token'
import {
  Action,
  AuthProvider,
  getUserDefaultPermissions,
  Permission,
  Resource,
  UserStatus
} from '@/types'

import { completeGoogleOAuth, logInOrSignUpWithGoogle } from '../google-oauth'

describe('google-oauth', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const mockDeviceInfo = {
    ipAddress: '192.168.1.1',
    userAgent: 'Mozilla/5.0 (Test)'
  }

  const mockGoogleProfile = {
    googleId: 'google-id-123',
    email: 'john@example.com',
    firstName: 'John',
    lastName: 'Doe'
  }

  let mockUser: User
  let mockUserRepo: any
  let mockAuthRepo: any
  let mockAuthRecord: AuthRecord
  let mockRbacRepo: any
  let mockRefreshTokenRepo: any
  let mockTeamRepo: any
  let mockTransaction: ReturnType<typeof createTransactionMock>

  let mockResolvePermissions: any

  beforeEach(async () => {
    mockUser = buildUser()

    mockAuthRecord = {
      userId: testUuids.USER_1,
      provider: AuthProvider.Google,
      identifier: 'google-id-123',
      passwordHash: null,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01')
    }

    mockUserRepo = {
      findById: mock(async () => mockUser),
      findByEmail: mock(async () => undefined),
      create: mock(async () => mockUser),
      update: mock(async () => mockUser)
    } satisfies Partial<typeof userRepo>

    mockAuthRepo = {
      findByProvider: mock(async () => mockAuthRecord),
      create: mock(async () => {}),
      deleteByProvider: mock(async () => {})
    } satisfies Partial<typeof authRepo>

    mockRbacRepo = {
      grantInitialUserPermissions: mock(async () => {})
    } satisfies Partial<typeof rbacRepo>

    mockRefreshTokenRepo = {
      create: mock(async () => 1),
      revokeByUserId: mock(async () => {})
    } satisfies Partial<typeof refreshTokenRepo>

    mockTeamRepo = {
      findUserTeams: mock(async (): Promise<UserTeamInfo[]> => []),
      findUserInvites: mock(async (): Promise<UserTeamInvite[]> => []),
      findMembershipPermissions: mock(async () => [
        { action: Action.View, resource: Resource.Teams }
      ])
    } satisfies Partial<typeof teamRepo>

    mockTransaction = createTransactionMock()

    await moduleMocker.mock('@/data', () => ({
      authRepo: mockAuthRepo,
      db: mockTransaction,
      rbacRepo: mockRbacRepo,
      refreshTokenRepo: mockRefreshTokenRepo,
      teamRepo: mockTeamRepo,
      userRepo: mockUserRepo
    }))

    mockResolvePermissions = mock(async () => undefined)

    await moduleMocker.mock('../../resolve-permissions', () => ({
      resolvePermissionList: mockResolvePermissions
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('logs in returning Google user without creating new records', async () => {
    const result = await logInOrSignUpWithGoogle(
      mockGoogleProfile,
      mockDeviceInfo
    )

    expect(mockAuthRepo.findByProvider).toHaveBeenCalledWith(
      AuthProvider.Google,
      mockGoogleProfile.googleId
    )
    expect(mockUserRepo.findById).toHaveBeenCalledWith(mockAuthRecord.userId)
    expect(mockTransaction.transaction).not.toHaveBeenCalled()
    expect(result.data.user).toEqual(mockUser)
  })

  it('includes team when returning user belongs to one', async () => {
    const mockTeam = {
      id: 'team-1',
      membershipId: testUuids.MEMBERSHIP_1,
      name: 'Acme',
      position: 'Engineer'
    }
    mockTeamRepo.findUserTeams.mockImplementation(async () => [mockTeam])

    const result = await logInOrSignUpWithGoogle(
      mockGoogleProfile,
      mockDeviceInfo
    )

    expect(result.data.team).toEqual({
      id: 'team-1',
      name: 'Acme',
      position: 'Engineer',
      permissions: [Permission.ViewTeams]
    })
    expect(mockTeamRepo.findUserTeams).toHaveBeenCalledWith(mockUser.id)
  })

  it('preserves the nickname of an existing Google user', async () => {
    mockUser.nickname = 'Custom label'
    const result = await logInOrSignUpWithGoogle(
      mockGoogleProfile,
      mockDeviceInfo
    )

    expect(result.data.user.nickname).toBe('Custom label')
    expect(mockUserRepo.create).not.toHaveBeenCalled()
    expect(mockUserRepo.update).not.toHaveBeenCalled()
  })

  describe('when Google user has no account', () => {
    beforeEach(() => {
      mockAuthRepo.findByProvider.mockImplementation(async () => null)
      mockUserRepo.findByEmail.mockImplementation(async () => null)
    })

    it('uses the email prefix when Google omits firstName', async () => {
      await logInOrSignUpWithGoogle(
        {
          ...mockGoogleProfile,
          email: 'slava+google@example.com',
          firstName: undefined
        },
        mockDeviceInfo
      )

      expect(mockUserRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ nickname: 'slava', firstName: undefined }),
        expect.anything()
      )
    })

    it('creates user and Google auth record in a transaction', async () => {
      await logInOrSignUpWithGoogle(mockGoogleProfile, mockDeviceInfo)

      expect(mockTransaction.transaction).toHaveBeenCalledTimes(1)
      expect(mockUserRepo.create).toHaveBeenCalledWith(
        {
          nickname: mockGoogleProfile.firstName,
          firstName: mockGoogleProfile.firstName,
          lastName: mockGoogleProfile.lastName,
          email: mockGoogleProfile.email,
          status: UserStatus.Verified
        },
        expect.anything()
      )
      expect(mockAuthRepo.create).toHaveBeenCalledWith(
        {
          userId: mockUser.id,
          provider: AuthProvider.Google,
          identifier: mockGoogleProfile.googleId
        },
        expect.anything()
      )
    })

    it('grants default permissions to new user', async () => {
      await logInOrSignUpWithGoogle(mockGoogleProfile, mockDeviceInfo)

      expect(mockRbacRepo.grantInitialUserPermissions).toHaveBeenCalledTimes(1)
      expect(mockRbacRepo.grantInitialUserPermissions).toHaveBeenCalledWith(
        mockUser.id,
        getUserDefaultPermissions(),
        expect.anything()
      )
    })

    it('returns user data with a signed access token', async () => {
      const result = await logInOrSignUpWithGoogle(
        mockGoogleProfile,
        mockDeviceInfo
      )

      expect(result.data.user).toEqual(mockUser)
      await expect(verifyJwt(result.data.accessToken)).resolves.toMatchObject({
        id: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
        status: mockUser.status
      })
    })

    it('stores only the hash of the returned refresh token', async () => {
      const result = await logInOrSignUpWithGoogle(
        mockGoogleProfile,
        mockDeviceInfo
      )

      expect(mockRefreshTokenRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: mockUser.id,
          tokenHash: await hashToken(result.refreshToken),
          expiresAt: expect.any(Date)
        }),
        undefined
      )
    })
  })

  describe('when email user links Google account', () => {
    let existingEmailUser: User

    beforeEach(() => {
      existingEmailUser = {
        ...mockUser,
        status: UserStatus.New
      }

      mockAuthRepo.findByProvider.mockImplementation(async () => null)
      mockUserRepo.findByEmail.mockImplementation(async () => existingEmailUser)
      mockUserRepo.update.mockImplementation(async () => ({
        ...existingEmailUser,
        status: UserStatus.Verified
      }))
    })

    it('links Google auth to existing email account', async () => {
      await logInOrSignUpWithGoogle(mockGoogleProfile, mockDeviceInfo)

      expect(mockTransaction.transaction).toHaveBeenCalledTimes(1)
      expect(mockUserRepo.create).not.toHaveBeenCalled()
      expect(mockAuthRepo.create).toHaveBeenCalledWith(
        {
          userId: existingEmailUser.id,
          provider: AuthProvider.Google,
          identifier: mockGoogleProfile.googleId
        },
        expect.anything()
      )
    })

    it('verifies New user status after Google verification', async () => {
      await logInOrSignUpWithGoogle(mockGoogleProfile, mockDeviceInfo)

      expect(mockUserRepo.update).toHaveBeenCalledWith(
        existingEmailUser.id,
        { status: UserStatus.Verified },
        expect.anything()
      )
    })

    it('drops the password and sessions of a New account', async () => {
      await logInOrSignUpWithGoogle(mockGoogleProfile, mockDeviceInfo)

      expect(mockAuthRepo.deleteByProvider).toHaveBeenCalledWith(
        existingEmailUser.id,
        AuthProvider.Local,
        expect.anything()
      )
      expect(mockRefreshTokenRepo.revokeByUserId).toHaveBeenCalledWith(
        existingEmailUser.id,
        undefined,
        expect.anything()
      )
    })

    it('keeps password and sessions of an already-verified user', async () => {
      mockUserRepo.findByEmail.mockImplementation(async () => ({
        ...existingEmailUser,
        status: UserStatus.Verified
      }))

      await logInOrSignUpWithGoogle(mockGoogleProfile, mockDeviceInfo)

      expect(mockUserRepo.update).not.toHaveBeenCalled()
      expect(mockAuthRepo.deleteByProvider).not.toHaveBeenCalled()
      expect(mockRefreshTokenRepo.revokeByUserId).not.toHaveBeenCalled()
    })

    it('keeps existing permissions', async () => {
      await logInOrSignUpWithGoogle(mockGoogleProfile, mockDeviceInfo)

      expect(mockRbacRepo.grantInitialUserPermissions).not.toHaveBeenCalled()
    })
  })

  it('signs up in a transaction when Google auth record points to missing user', async () => {
    mockAuthRepo.findByProvider.mockImplementation(async () => ({
      ...mockAuthRecord,
      userId: testUuids.USER_2
    }))
    mockUserRepo.findById.mockImplementation(async () => null)
    mockUserRepo.findByEmail.mockImplementation(async () => null)
    mockUserRepo.create.mockImplementation(async () => mockUser)

    await logInOrSignUpWithGoogle(mockGoogleProfile, mockDeviceInfo)

    expect(mockTransaction.transaction).toHaveBeenCalledTimes(1)
  })

  it('creates user from profile without lastName', async () => {
    const profileWithoutLastName = {
      ...mockGoogleProfile,
      lastName: undefined
    }
    mockAuthRepo.findByProvider.mockImplementation(async () => null)
    mockUserRepo.findByEmail.mockImplementation(async () => null)

    await logInOrSignUpWithGoogle(profileWithoutLastName, mockDeviceInfo)

    expect(mockUserRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ lastName: undefined }),
      expect.anything()
    )
  })

  describe('completeGoogleOAuth', () => {
    let mockExchangeCodeForProfile: any

    beforeEach(async () => {
      mockExchangeCodeForProfile = mock(async () => ({
        id: 'google-id-123',
        email: 'john@example.com',
        firstName: 'John',
        lastName: 'Doe'
      }))

      await moduleMocker.mock('@/services/google', () => ({
        exchangeCodeForProfile: mockExchangeCodeForProfile
      }))
    })

    it('exchanges code and logs the user in', async () => {
      const result = await completeGoogleOAuth('auth-code', mockDeviceInfo)

      expect(mockExchangeCodeForProfile).toHaveBeenCalledWith('auth-code')
      expect(mockAuthRepo.findByProvider).toHaveBeenCalledWith(
        AuthProvider.Google,
        'google-id-123'
      )
      expect(result).toEqual({
        isNew: false,
        refreshToken: expect.any(String)
      })
    })

    it('propagates profile exchange failure', async () => {
      mockExchangeCodeForProfile.mockImplementation(async () => {
        throw new Error('Google token exchange failed')
      })

      await expect(
        completeGoogleOAuth('bad-code', mockDeviceInfo)
      ).rejects.toThrow('Google token exchange failed')
    })
  })
})
