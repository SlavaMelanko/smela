import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import type { rbacRepo, User, userRepo } from '@/data'

import { buildUser, ModuleMocker, testUuids } from '@/__tests__'
import { ErrorCode } from '@/errors'
import { Action, getAdminBasePermissions, Resource, Role } from '@/types'

import { getAdminPermissions, updateAdminPermissions } from '..'

describe('admin permissions', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const ADMIN_ID = testUuids.ADMIN_1

  let mockAdmin: User | undefined
  let mockUserRepo: any
  let mockRbacRepo: any

  beforeEach(async () => {
    mockAdmin = buildUser({ id: ADMIN_ID, role: Role.Admin })

    mockUserRepo = {
      findById: mock(async () => mockAdmin)
    } satisfies Partial<typeof userRepo>
    mockRbacRepo = {
      findUserPermissions: mock(async () => [
        { action: Action.View, resource: Resource.Users }
      ]),
      setUserPermissions: mock(async () => {})
    } satisfies Partial<typeof rbacRepo>

    await moduleMocker.mock('@/data', () => ({
      userRepo: mockUserRepo,
      rbacRepo: mockRbacRepo
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  describe('getAdminPermissions', () => {
    it('merges granted permissions into the admin baseline', async () => {
      const { permissions } = await getAdminPermissions(ADMIN_ID)

      expect(permissions).toEqual({
        ...getAdminBasePermissions(),
        users: { ...getAdminBasePermissions().users, view: true }
      })
    })

    it.each([
      { kind: 'missing', user: undefined },
      { kind: 'not an admin', user: buildUser({ role: Role.User }) }
    ])('throws NotFound when target is $kind', async ({ user }) => {
      mockAdmin = user

      const error = await getAdminPermissions(ADMIN_ID).catch((e: unknown) => e)

      expect(error).toMatchObject({ code: ErrorCode.NotFound })
    })
  })

  describe('updateAdminPermissions', () => {
    const input = getAdminBasePermissions()

    it('stores permissions and returns the resolved map', async () => {
      const { permissions } = await updateAdminPermissions(ADMIN_ID, input)

      expect(mockRbacRepo.setUserPermissions).toHaveBeenCalledWith(
        ADMIN_ID,
        input
      )
      expect(permissions.users?.view).toBe(true)
    })

    it('throws NotFound and skips update when target is not an admin', async () => {
      mockAdmin = undefined

      const error = await updateAdminPermissions(ADMIN_ID, input).catch(
        (e: unknown) => e
      )

      expect(error).toMatchObject({ code: ErrorCode.NotFound })
      expect(mockRbacRepo.setUserPermissions).not.toHaveBeenCalled()
    })
  })
})
