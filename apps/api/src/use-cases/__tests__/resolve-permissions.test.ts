import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import type { ActivePermissionRow, rbacRepo, teamRepo } from '@/data'

import { ModuleMocker, testUuids } from '@/__tests__'
import { Action, Permission, Resource } from '@/types'

import {
  resolveMembershipPermissionList,
  resolveMembershipPermissionMap,
  resolvePermissionList,
  resolvePermissionMap
} from '../resolve-permissions'

describe('resolvePermissionList', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  let mockRbacRepo: any

  beforeEach(async () => {
    mockRbacRepo = {
      findUserPermissions: mock(async (): Promise<ActivePermissionRow[]> => [])
    } satisfies Partial<typeof rbacRepo>

    await moduleMocker.mock('@/data', () => ({
      rbacRepo: mockRbacRepo
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('returns undefined when user has no permissions', async () => {
    const result = await resolvePermissionList(testUuids.USER_1)

    expect(result).toBeUndefined()
    expect(mockRbacRepo.findUserPermissions).toHaveBeenCalledWith(
      testUuids.USER_1
    )
  })

  it('maps action:resource rows to typed Permission values', async () => {
    mockRbacRepo.findUserPermissions.mockImplementation(async () => [
      { action: Action.View, resource: Resource.Users },
      { action: Action.Manage, resource: Resource.Teams }
    ])

    const result = await resolvePermissionList(testUuids.ADMIN_1)

    expect(result).toEqual([Permission.ViewUsers, Permission.ManageTeams])
  })

  it('passes userId to the repository', async () => {
    await resolvePermissionList(testUuids.ADMIN_1)

    expect(mockRbacRepo.findUserPermissions).toHaveBeenCalledWith(
      testUuids.ADMIN_1
    )
    expect(mockRbacRepo.findUserPermissions).toHaveBeenCalledTimes(1)
  })

  it('returns all permissions when repository returns multiple rows', async () => {
    mockRbacRepo.findUserPermissions.mockImplementation(async () => [
      { action: Action.View, resource: Resource.Users },
      { action: Action.View, resource: Resource.Admins },
      { action: Action.View, resource: Resource.Teams },
      { action: Action.Manage, resource: Resource.Users },
      { action: Action.Manage, resource: Resource.Admins },
      { action: Action.Manage, resource: Resource.Teams }
    ])

    const result = await resolvePermissionList(testUuids.USER_1)

    expect(result).toHaveLength(6)
    expect(result).toContain(Permission.ViewUsers)
    expect(result).toContain(Permission.ViewAdmins)
    expect(result).toContain(Permission.ViewTeams)
    expect(result).toContain(Permission.ManageUsers)
    expect(result).toContain(Permission.ManageAdmins)
    expect(result).toContain(Permission.ManageTeams)
  })
})

describe('permission maps and membership permissions', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const rows: ActivePermissionRow[] = [
    { action: Action.View, resource: Resource.Users },
    { action: Action.Manage, resource: Resource.Users }
  ]
  const baseline = {
    users: { view: false, manage: false },
    teams: { view: false, manage: false }
  }

  beforeEach(async () => {
    await moduleMocker.mock('@/data', () => ({
      rbacRepo: {
        findUserPermissions: mock(async () => rows)
      } satisfies Partial<typeof rbacRepo>,
      teamRepo: {
        findMembershipPermissions: mock(async () => rows)
      } satisfies Partial<typeof teamRepo>
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('groups user permissions by resource', async () => {
    expect(await resolvePermissionMap(testUuids.USER_1)).toEqual({
      users: { view: true, manage: true }
    })
  })

  it('fills missing permissions with false from the baseline', async () => {
    const result = await resolvePermissionMap(testUuids.USER_1, baseline)

    expect(result).toEqual({
      users: { view: true, manage: true },
      teams: { view: false, manage: false }
    })
    expect(baseline.users.view).toBe(false)
  })

  it('lists membership permissions', async () => {
    expect(
      await resolveMembershipPermissionList(testUuids.MEMBERSHIP_1)
    ).toEqual([Permission.ViewUsers, Permission.ManageUsers])
  })

  it('groups membership permissions by resource over a baseline', async () => {
    const result = await resolveMembershipPermissionMap(
      testUuids.MEMBERSHIP_1,
      baseline
    )

    expect(result.users).toEqual({ view: true, manage: true })
    expect(result.teams).toEqual({ view: false, manage: false })
  })
})
