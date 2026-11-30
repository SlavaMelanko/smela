import type { Hono } from 'hono'

import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import type { TeamWithMemberCount } from '@/data'

import {
  buildTeam,
  buildTeamMember,
  createTeamAccessRepoMock,
  createTestApp,
  doRequest,
  get,
  ModuleMocker,
  patch,
  post,
  TEST_TEAM_ID,
  testUuids,
  withClaims
} from '@/__tests__'
import { AppError, ErrorCode } from '@/errors'
import { HttpStatus } from '@/net/http'
import { Permission, Role } from '@/types'

import { teamsRoute } from '../../../..'

describe('user /teams/:teamId/members/:memberId', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const MEMBERS_URL = `/api/v1/user/verified/teams/${TEST_TEAM_ID}/members`
  const MEMBER_URL = `${MEMBERS_URL}/${testUuids.USER_2}`
  const SELF_URL = `${MEMBERS_URL}/${testUuids.USER_1}`

  let app: Hono

  let mockTeam: TeamWithMemberCount
  let mockTeamRepo: any
  let mockTeamPermissions: any

  let mockUpdateTeamMember: any
  let mockRemoveTeamMember: any
  let mockResendMemberInvite: any
  let mockCancelMemberInvite: any

  // Team permissions come from the membership, not the claims
  const buildApp = () =>
    createTestApp('/api/v1/user/verified', teamsRoute, [
      withClaims({ id: testUuids.USER_1, role: Role.User, permissions: [] })
    ])

  beforeEach(async () => {
    mockTeam = buildTeam()
    mockTeamRepo = createTeamAccessRepoMock(mockTeam)

    await moduleMocker.mock('@/data', () => ({
      teamRepo: mockTeamRepo
    }))

    mockTeamPermissions = mock(async (): Promise<Permission[]> => [
      Permission.ViewTeams,
      Permission.ManageTeams
    ])

    await moduleMocker.mock('@/use-cases/resolve-permissions', () => ({
      resolveMembershipPermissionList: mockTeamPermissions
    }))

    mockUpdateTeamMember = mock(async () => ({
      member: { id: testUuids.USER_2, firstName: 'Alice' }
    }))
    mockRemoveTeamMember = mock(async () => ({ success: true }))
    mockResendMemberInvite = mock(async () => ({ success: true }))
    mockCancelMemberInvite = mock(async () => ({ success: true }))

    await moduleMocker.mock('@/use-cases/user', () => ({
      getTeamMember: (member: unknown) => ({ member }),
      updateTeamMember: mockUpdateTeamMember,
      removeTeamMember: mockRemoveTeamMember,
      resendMemberInvite: mockResendMemberInvite,
      cancelMemberInvite: mockCancelMemberInvite
    }))

    app = buildApp()
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  describe('GET /teams/:teamId/members/:memberId', () => {
    it('returns target member resolved by team-access middleware', async () => {
      const res = await get(app, MEMBER_URL)

      expect(res.status).toBe(HttpStatus.OK)
      expect(mockTeamRepo.findMember).toHaveBeenCalledWith(
        TEST_TEAM_ID,
        testUuids.USER_2
      )

      const data = await res.json()
      expect(data.member).toMatchObject({ id: testUuids.USER_2 })
    })

    it('rejects invalid member id', async () => {
      const res = await get(app, `${MEMBERS_URL}/not-a-uuid`)

      expect(res.status).toBe(HttpStatus.BAD_REQUEST)
      expect(mockTeamRepo.findMember).not.toHaveBeenCalled()
    })

    it('returns 403 when membership lacks view permission', async () => {
      mockTeamPermissions.mockImplementation(async () => [])

      const res = await get(app, MEMBER_URL)

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
    })

    it('returns 404 when target member is not in team', async () => {
      mockTeamRepo.findMember.mockImplementation(
        async (_teamId: string, memberId: string) =>
          memberId === testUuids.USER_2 ? undefined : buildTeamMember(memberId)
      )

      const res = await get(app, MEMBER_URL)

      expect(res.status).toBe(HttpStatus.NOT_FOUND)
    })
  })

  describe('PATCH /teams/:teamId/members/:memberId', () => {
    const body = { membership: { position: 'Lead' } }

    it('updates member and return OK status', async () => {
      const res = await patch(app, MEMBER_URL, body)

      expect(res.status).toBe(HttpStatus.OK)
      expect(mockUpdateTeamMember).toHaveBeenCalledWith(
        TEST_TEAM_ID,
        testUuids.USER_2,
        body,
        Role.User
      )

      const data = await res.json()
      expect(data.member).toMatchObject({ id: testUuids.USER_2 })
    })

    it('rejects unknown body fields', async () => {
      const res = await patch(app, MEMBER_URL, { ...body, hacker: true })

      expect(res.status).toBe(HttpStatus.BAD_REQUEST)
      expect(mockUpdateTeamMember).not.toHaveBeenCalled()
    })

    it('returns 403 for non-self update without manage permission', async () => {
      mockTeamPermissions.mockImplementation(async () => [Permission.ViewTeams])

      const res = await patch(app, MEMBER_URL, body)

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
      expect(mockUpdateTeamMember).not.toHaveBeenCalled()
    })

    it('allows self-update of member fields without manage permission', async () => {
      mockTeamPermissions.mockImplementation(async () => [Permission.ViewTeams])
      const selfBody = { member: { firstName: 'Jane', lastName: 'Smith' } }

      const res = await patch(app, SELF_URL, selfBody)

      expect(res.status).toBe(HttpStatus.OK)
      expect(mockUpdateTeamMember).toHaveBeenCalledWith(
        TEST_TEAM_ID,
        testUuids.USER_1,
        selfBody,
        Role.User
      )
    })

    it('forbids team manager from updating another user member fields', async () => {
      const res = await patch(app, MEMBER_URL, { member: { firstName: 'Eve' } })

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
      expect(mockUpdateTeamMember).not.toHaveBeenCalled()
    })

    it('ignores an empty member object for team managers', async () => {
      const emptyMemberBody = { ...body, member: {} }

      const res = await patch(app, MEMBER_URL, emptyMemberBody)

      expect(res.status).toBe(HttpStatus.OK)
    })

    it.each([Role.Admin, Role.Owner])(
      'allows %s to update another user member fields',
      async role => {
        app = createTestApp('/api/v1/user/verified', teamsRoute, [
          withClaims({
            id: testUuids.USER_1,
            role,
            permissions: [Permission.ManageTeams]
          })
        ])
        const adminBody = { member: { firstName: 'Eve' } }

        const res = await patch(app, MEMBER_URL, adminBody)

        expect(res.status).toBe(HttpStatus.OK)
        expect(mockUpdateTeamMember).toHaveBeenCalledWith(
          TEST_TEAM_ID,
          testUuids.USER_2,
          adminBody,
          role
        )
      }
    )

    it('forbids self-update of membership fields without manage permission', async () => {
      mockTeamPermissions.mockImplementation(async () => [Permission.ViewTeams])
      const selfBody = {
        member: { firstName: 'Jane' },
        membership: { position: 'Lead' }
      }

      const res = await patch(app, SELF_URL, selfBody)

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
      expect(mockUpdateTeamMember).not.toHaveBeenCalled()
    })

    it('returns error status when use case throws', async () => {
      mockUpdateTeamMember.mockImplementation(async () => {
        throw new Error('Member not found')
      })

      const res = await patch(app, MEMBER_URL, body)

      expect(res.status).toBe(HttpStatus.INTERNAL_SERVER_ERROR)
    })
  })

  describe('DELETE /teams/:teamId/members/:memberId', () => {
    it('returns 403 when the use case rejects creator removal', async () => {
      mockRemoveTeamMember.mockImplementation(async () => {
        throw new AppError(
          ErrorCode.Forbidden,
          'Cannot remove the team creator'
        )
      })

      const res = await doRequest(app, MEMBER_URL, 'DELETE')

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
    })

    it.each([Role.Admin, Role.Owner])(
      'passes the authenticated %s role to removal',
      async role => {
        app = createTestApp('/api/v1/user/verified', teamsRoute, [
          withClaims({
            id: testUuids.USER_1,
            role,
            permissions: [Permission.ManageTeams]
          })
        ])

        const res = await doRequest(app, MEMBER_URL, 'DELETE')

        expect(res.status).toBe(HttpStatus.OK)
        expect(mockRemoveTeamMember).toHaveBeenCalledWith(
          mockTeam,
          expect.objectContaining({ id: testUuids.USER_2 }),
          role
        )
      }
    )

    it('removes member and return OK status', async () => {
      const res = await doRequest(app, MEMBER_URL, 'DELETE')

      expect(res.status).toBe(HttpStatus.OK)
      expect(mockRemoveTeamMember).toHaveBeenCalledWith(
        mockTeam,
        expect.objectContaining({ id: testUuids.USER_2 }),
        Role.User
      )

      const data = await res.json()
      expect(data).toEqual({ success: true })
    })

    it('lets a member leave the team without manage permission', async () => {
      mockTeamPermissions.mockImplementation(async () => [Permission.ViewTeams])

      const res = await doRequest(app, SELF_URL, 'DELETE')

      expect(res.status).toBe(HttpStatus.OK)
      expect(mockRemoveTeamMember).toHaveBeenCalledWith(
        mockTeam,
        expect.objectContaining({ id: testUuids.USER_1 }),
        Role.User
      )
    })

    it('returns 403 when membership lacks manage permission', async () => {
      mockTeamPermissions.mockImplementation(async () => [Permission.ViewTeams])

      const res = await doRequest(app, MEMBER_URL, 'DELETE')

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
      expect(mockRemoveTeamMember).not.toHaveBeenCalled()
    })
  })

  describe('POST /teams/:teamId/members/:memberId/resend-invite', () => {
    it('resends invite with team, target member, and inviter id', async () => {
      const res = await post(app, `${MEMBER_URL}/resend-invite`)

      expect(res.status).toBe(HttpStatus.OK)
      expect(mockResendMemberInvite).toHaveBeenCalledWith(
        mockTeam,
        expect.objectContaining({ id: testUuids.USER_2 }),
        testUuids.USER_1
      )
    })

    it('returns 403 when membership lacks manage permission', async () => {
      mockTeamPermissions.mockImplementation(async () => [Permission.ViewTeams])

      const res = await post(app, `${MEMBER_URL}/resend-invite`)

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
      expect(mockResendMemberInvite).not.toHaveBeenCalled()
    })
  })

  describe('POST /teams/:teamId/members/:memberId/cancel-invite', () => {
    it('cancels invite for target member', async () => {
      const res = await post(app, `${MEMBER_URL}/cancel-invite`)

      expect(res.status).toBe(HttpStatus.OK)
      expect(mockCancelMemberInvite).toHaveBeenCalledWith(
        TEST_TEAM_ID,
        expect.objectContaining({ id: testUuids.USER_2 })
      )
    })

    it('returns error status when use case throws', async () => {
      mockCancelMemberInvite.mockImplementation(async () => {
        throw new Error('Invite not found')
      })

      const res = await post(app, `${MEMBER_URL}/cancel-invite`)

      expect(res.status).toBe(HttpStatus.INTERNAL_SERVER_ERROR)
    })
  })
})
