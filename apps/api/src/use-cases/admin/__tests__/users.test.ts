import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import type { refreshTokenRepo, SearchResult, User, userRepo } from '@/data'

import {
  buildUser,
  createTransactionMock,
  ModuleMocker,
  testUuids
} from '@/__tests__'
import { AppError, ErrorCode } from '@/errors'
import { Role, UserStatus } from '@/types'

import { getUser, searchUsers, updateUser } from '../users'

describe('searchUsers', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const DEFAULT_PAGINATION = { page: 1, limit: 25 }

  let mockSearchResult: SearchResult
  let mockUserRepo: any

  beforeEach(async () => {
    mockSearchResult = {
      users: [
        {
          id: testUuids.USER_1,
          nickname: 'John',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          role: Role.User,
          status: UserStatus.Active,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01')
        }
      ],
      pagination: { page: 1, limit: 25, total: 1, totalPages: 1 }
    }

    mockUserRepo = {
      search: mock(async () => mockSearchResult)
    } satisfies Partial<typeof userRepo>

    await moduleMocker.mock('@/data', () => ({
      userRepo: mockUserRepo
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('filters out admin roles from search params', async () => {
    await searchUsers(
      { roles: [Role.Admin, Role.User, Role.Owner] },
      DEFAULT_PAGINATION
    )

    expect(mockUserRepo.search).toHaveBeenCalledWith(
      { roles: [Role.User] },
      DEFAULT_PAGINATION
    )
  })

  it('defaults to user roles when all roles are filtered out', async () => {
    await searchUsers({ roles: [Role.Admin, Role.Owner] }, DEFAULT_PAGINATION)

    expect(mockUserRepo.search).toHaveBeenCalledWith(
      { roles: [Role.User] },
      DEFAULT_PAGINATION
    )
  })

  it('returns users and pagination data', async () => {
    const result = await searchUsers({ roles: [Role.User] }, DEFAULT_PAGINATION)

    expect(result).toEqual({
      data: { users: mockSearchResult.users },
      pagination: mockSearchResult.pagination
    })
  })

  it('preserves statuses in search params', async () => {
    await searchUsers(
      { roles: [Role.User], statuses: [UserStatus.Active, UserStatus.Active] },
      DEFAULT_PAGINATION
    )

    expect(mockUserRepo.search).toHaveBeenCalledWith(
      { roles: [Role.User], statuses: [UserStatus.Active, UserStatus.Active] },
      DEFAULT_PAGINATION
    )
  })
})

describe('getUser', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  let mockUser: User
  let mockUserRepo: any

  beforeEach(async () => {
    mockUser = buildUser({ status: UserStatus.Active })

    mockUserRepo = {
      findByIdExtended: mock(async (): Promise<User | undefined> => mockUser)
    } satisfies Partial<typeof userRepo>

    await moduleMocker.mock('@/data', () => ({
      userRepo: mockUserRepo
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('returns user when found', async () => {
    const result = await getUser(testUuids.USER_1)

    expect(mockUserRepo.findByIdExtended).toHaveBeenCalledWith(testUuids.USER_1)
    expect(result).toEqual({ user: mockUser })
  })

  it('throws NotFound when user is missing', async () => {
    mockUserRepo.findByIdExtended.mockImplementation(async () => undefined)

    await expect(getUser(testUuids.NON_EXISTENT)).rejects.toThrow(AppError)
    await expect(getUser(testUuids.NON_EXISTENT)).rejects.toMatchObject({
      code: ErrorCode.NotFound,
      message: 'User not found'
    })
  })
})

describe('updateUser', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  let mockUser: User
  let mockUserRepo: any
  let mockRefreshTokenRepo: any

  beforeEach(async () => {
    mockUser = buildUser({ role: Role.User, status: UserStatus.Active })

    mockUserRepo = {
      findById: mock(async () => mockUser),
      update: mock(async () => mockUser)
    } satisfies Partial<typeof userRepo>
    mockRefreshTokenRepo = {
      revokeByUserId: mock(async () => {})
    } satisfies Partial<typeof refreshTokenRepo>

    await moduleMocker.mock('@/data', () => ({
      db: createTransactionMock(),
      userRepo: mockUserRepo,
      refreshTokenRepo: mockRefreshTokenRepo
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it.each([UserStatus.Suspended, UserStatus.Archived])(
    'revokes all sessions when status changes to %s',
    async status => {
      await updateUser(mockUser.id, { status })

      expect(mockRefreshTokenRepo.revokeByUserId).toHaveBeenCalledWith(
        mockUser.id,
        undefined,
        {}
      )
    }
  )

  it.each([
    { kind: 'missing', user: undefined },
    { kind: 'not a user', user: buildUser({ role: Role.Admin }) }
  ])('throws NotFound when target is $kind', async ({ user }) => {
    mockUserRepo.findById.mockImplementation(async () => user)

    const error = await updateUser(testUuids.USER_1, {
      nickname: 'New'
    }).catch((e: unknown) => e)

    expect(error).toMatchObject({ code: ErrorCode.NotFound })
    expect(mockUserRepo.update).not.toHaveBeenCalled()
  })

  it.each([{ status: UserStatus.Active }, { nickname: 'New' }])(
    'keeps sessions for %o',
    async updates => {
      await updateUser(mockUser.id, updates)

      expect(mockRefreshTokenRepo.revokeByUserId).not.toHaveBeenCalled()
    }
  )
})
