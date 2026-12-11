import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import type { teamRepo, userRepo } from '@/data'

import {
  buildTeam,
  buildTeamMember,
  ModuleMocker,
  testUuids
} from '@/__tests__'
import { ErrorCode } from '@/errors'
import { Action, MembershipStatus, Resource, Role } from '@/types'

import {
  getTeamMember,
  getTeamMemberPermissions,
  getTeamMembers,
  getTeamMemberSteam,
  removeTeamMember,
  updateTeamMember,
  updateTeamMemberPermissions
} from '../members'

const { ADMIN_1, USER_1, USER_2, USER_3 } = testUuids
const TEAM_ID = testUuids.TEAM_1

const creatorTeam = buildTeam({ creator: { id: USER_1, nickname: 'Alice' } })

// Admins and former members have no membership, so they can't be the edited member
const teamsWithoutProtectedCreator = [
  { kind: 'no creator', team: buildTeam() },
  {
    kind: 'an admin creator',
    team: buildTeam({ creator: { id: ADMIN_1, nickname: 'Admin' } })
  },
  {
    kind: 'a former member creator',
    team: buildTeam({ creator: { id: USER_3, nickname: 'Carol' } })
  }
]

describe('pending member masking', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const pending = {
    ...buildTeamMember(USER_1),
    status: MembershipStatus.Pending,
    firstName: 'Alice',
    lastName: 'Smith',
    lastActive: new Date()
  }
  const active = { ...pending, id: USER_2, status: MembershipStatus.Active }

  let mockTeamRepo: any
  let mockUserRepo: any
  let mockGetSteamAccount: any

  beforeEach(async () => {
    mockGetSteamAccount = mock(async () => ({ steam: { steamId: '1' } }))
    mockTeamRepo = {
      findMember: mock(async () => pending),
      findMembers: mock(async () => [pending, active]),
      updateMembership: mock(async (): Promise<any> => ({}))
    } satisfies Partial<typeof teamRepo>
    mockUserRepo = {
      update: mock(async (): Promise<any> => ({}))
    } satisfies Partial<typeof userRepo>

    await moduleMocker.mock('@/data', () => ({
      teamRepo: mockTeamRepo,
      userRepo: mockUserRepo
    }))
    await moduleMocker.mock('../steam', () => ({
      getSteamAccount: mockGetSteamAccount
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  const maskedFields = {
    nickname: 'alice',
    firstName: null,
    lastName: null,
    lastActive: null
  }

  it('hides profile and activity of a pending member from users', () => {
    const { member } = getTeamMember(pending, Role.User)

    expect(member).toMatchObject({ ...maskedFields, email: pending.email })
  })

  it.each([Role.Admin, Role.Owner])('shows a pending member to %s', role => {
    expect(getTeamMember(pending, role).member).toEqual(pending)
  })

  it('shows an active member to users', () => {
    expect(getTeamMember(active, Role.User).member).toEqual(active)
  })

  it('hides the Steam account of a pending member from users', async () => {
    expect(await getTeamMemberSteam(pending, Role.User)).toEqual({
      steam: null
    })
    expect(mockGetSteamAccount).not.toHaveBeenCalled()
  })

  it('shows the Steam account of a pending member to admins', async () => {
    await getTeamMemberSteam(pending, Role.Admin)

    expect(mockGetSteamAccount).toHaveBeenCalledWith(USER_1)
  })

  it('shows the Steam account of an active member to users', async () => {
    await getTeamMemberSteam(active, Role.User)

    expect(mockGetSteamAccount).toHaveBeenCalledWith(USER_2)
  })

  it('masks only pending members in the list for users', async () => {
    const { members } = await getTeamMembers(TEAM_ID, Role.User)

    expect(members[0]).toMatchObject(maskedFields)
    expect(members[1]).toEqual(active)
  })

  it('shows pending members in the list to admins', async () => {
    const { members } = await getTeamMembers(TEAM_ID, Role.Admin)

    expect(members[0]).toEqual(pending)
  })

  it('masks a pending member in the update response for users', async () => {
    const { member } = await updateTeamMember(
      TEAM_ID,
      USER_1,
      { membership: { position: 'Lead' } },
      Role.User
    )

    expect(member).toMatchObject(maskedFields)
  })

  it('updates the member profile and membership together', async () => {
    await updateTeamMember(
      TEAM_ID,
      USER_1,
      { membership: { position: 'Lead' }, member: { nickname: 'Al' } },
      Role.Admin
    )

    expect(mockUserRepo.update).toHaveBeenCalledWith(USER_1, { nickname: 'Al' })
    expect(mockTeamRepo.updateMembership).toHaveBeenCalledWith(
      USER_1,
      TEAM_ID,
      { position: 'Lead' }
    )
  })
})

describe('removeTeamMember', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  let mockTeamRepoDeleteMembership: any
  let mockUserRepoUpdate: any

  beforeEach(async () => {
    mockTeamRepoDeleteMembership = mock(async () => {})
    mockUserRepoUpdate = mock(async () => {})

    await moduleMocker.mock('@/data', () => ({
      teamRepo: {
        deleteMembership: mockTeamRepoDeleteMembership
      } satisfies Partial<typeof teamRepo>,
      userRepo: { update: mockUserRepoUpdate } satisfies Partial<
        typeof userRepo
      >
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('deletes a non-creator membership and keeps the user account untouched', async () => {
    const team = buildTeam({ creator: { id: USER_2, nickname: 'Bob' } })

    const result = await removeTeamMember(
      team,
      buildTeamMember(USER_1),
      Role.User
    )

    expect(mockTeamRepoDeleteMembership).toHaveBeenCalledWith(USER_1, team.id)
    expect(mockUserRepoUpdate).not.toHaveBeenCalled()
    expect(result).toEqual({ success: true })
  })

  it('rejects removing the active creator', async () => {
    const error = await removeTeamMember(
      creatorTeam,
      buildTeamMember(USER_1),
      Role.User
    ).catch((err: unknown) => err)

    expect(error).toMatchObject({ code: ErrorCode.Forbidden })
    expect(mockTeamRepoDeleteMembership).not.toHaveBeenCalled()
  })

  it.each([Role.Admin, Role.Owner])(
    'allows platform %s to remove the creator',
    async role => {
      const result = await removeTeamMember(
        creatorTeam,
        buildTeamMember(USER_1),
        role
      )

      expect(result).toEqual({ success: true })
      expect(mockTeamRepoDeleteMembership).toHaveBeenCalledWith(
        USER_1,
        creatorTeam.id
      )
    }
  )

  it.each(teamsWithoutProtectedCreator)(
    'allows removal in a team with $kind',
    async ({ team }) => {
      const result = await removeTeamMember(
        team,
        buildTeamMember(USER_1),
        Role.User
      )

      expect(result).toEqual({ success: true })
    }
  )

  it('does not protect a pending membership of the creator', async () => {
    const member = {
      ...buildTeamMember(USER_1),
      status: MembershipStatus.Pending
    }

    const result = await removeTeamMember(creatorTeam, member, Role.User)

    expect(result).toEqual({ success: true })
  })
})

describe('team member permissions', () => {
  const MEMBERSHIP_ID = testUuids.MEMBERSHIP_1
  const moduleMocker = new ModuleMocker(import.meta.url)

  let mockTeamRepo: any

  beforeEach(async () => {
    mockTeamRepo = {
      findMembershipPermissions: mock(async () => [
        { action: Action.Manage, resource: Resource.Teams },
        { action: Action.View, resource: Resource.Teams }
      ]),
      setMembershipPermissions: mock(async () => {})
    } satisfies Partial<typeof teamRepo>

    await moduleMocker.mock('@/data', () => ({
      teamRepo: mockTeamRepo
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  describe('getTeamMemberPermissions', () => {
    it('merges membership permissions into the member baseline', async () => {
      const result = await getTeamMemberPermissions(MEMBERSHIP_ID)

      expect(mockTeamRepo.findMembershipPermissions).toHaveBeenCalledWith(
        MEMBERSHIP_ID
      )
      expect(result).toEqual({
        permissions: {
          [Resource.Teams]: { [Action.View]: true, [Action.Manage]: true }
        }
      })
    })
  })

  describe('updateTeamMemberPermissions', () => {
    const permissions = {
      [Resource.Teams]: { [Action.View]: true, [Action.Manage]: true }
    }

    it('writes permissions to membership', async () => {
      await updateTeamMemberPermissions(
        buildTeam(),
        buildTeamMember(USER_1),
        Role.User,
        permissions
      )

      expect(mockTeamRepo.setMembershipPermissions).toHaveBeenCalledWith(
        MEMBERSHIP_ID,
        permissions
      )
    })

    it('returns updated membership permissions', async () => {
      const result = await updateTeamMemberPermissions(
        buildTeam(),
        buildTeamMember(USER_1),
        Role.User,
        permissions
      )

      expect(result.permissions[Resource.Teams]).toEqual({
        [Action.View]: true,
        [Action.Manage]: true
      })
    })

    it('rejects editing the active creator permissions', async () => {
      const error = await updateTeamMemberPermissions(
        creatorTeam,
        buildTeamMember(USER_1),
        Role.User,
        permissions
      ).catch((err: unknown) => err)

      expect(error).toMatchObject({ code: ErrorCode.Forbidden })
      expect(mockTeamRepo.setMembershipPermissions).not.toHaveBeenCalled()
    })

    it('allows a member to edit a non-creator in a team with a creator', async () => {
      await updateTeamMemberPermissions(
        creatorTeam,
        buildTeamMember(USER_2),
        Role.User,
        permissions
      )

      expect(mockTeamRepo.setMembershipPermissions).toHaveBeenCalledWith(
        MEMBERSHIP_ID,
        permissions
      )
    })

    it.each(teamsWithoutProtectedCreator)(
      'allows editing permissions in a team with $kind',
      async ({ team }) => {
        await updateTeamMemberPermissions(
          team,
          buildTeamMember(USER_1),
          Role.User,
          permissions
        )

        expect(mockTeamRepo.setMembershipPermissions).toHaveBeenCalledWith(
          MEMBERSHIP_ID,
          permissions
        )
      }
    )

    it.each([Role.Admin, Role.Owner])(
      'allows platform %s to edit the creator permissions',
      async role => {
        await updateTeamMemberPermissions(
          creatorTeam,
          buildTeamMember(USER_1),
          role,
          permissions
        )

        expect(mockTeamRepo.setMembershipPermissions).toHaveBeenCalledWith(
          MEMBERSHIP_ID,
          permissions
        )
      }
    )
  })
})
