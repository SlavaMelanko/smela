import type { Hono } from 'hono'

import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import {
  buildTeam,
  createTeamAccessRepoMock,
  createTestApp,
  del,
  get,
  ModuleMocker,
  post,
  TEST_TEAM_ID,
  testUuids,
  withClaims
} from '@/__tests__'
import { HttpStatus } from '@/net/http'
import { Permission, Role } from '@/types'

import { teamsRoute } from '../../..'

const SESSIONS_URL = `/api/v1/user/verified/teams/${TEST_TEAM_ID}/sessions`
const SESSION_ID = '00000000-0000-4000-9e5e-000000000001'
const LINK_ID = '00000000-0000-4000-9e5e-000000000002'
const LINKS_URL = `${SESSIONS_URL}/${SESSION_ID}/links`

const asUser = withClaims({
  id: testUuids.USER_1,
  role: Role.User,
  permissions: []
})

const asAdmin = withClaims({
  id: testUuids.ADMIN_1,
  role: Role.Admin,
  permissions: [Permission.ViewTeams]
})

describe('user /teams/:teamId/sessions', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  let mockTeamPermissions: any
  let mockGetTeamSessions: any
  let mockCreateTeamSessionsFromMatches: any
  let mockAddSessionLink: any
  let mockRemoveSessionLink: any

  const createApp = (claims = asUser): Hono =>
    createTestApp('/api/v1/user/verified', teamsRoute, [claims])

  beforeEach(async () => {
    await moduleMocker.mock('@/data', () => ({
      teamRepo: createTeamAccessRepoMock(buildTeam())
    }))

    mockTeamPermissions = mock(async (): Promise<Permission[]> => [
      Permission.ViewTeams
    ])

    await moduleMocker.mock('@/use-cases/resolve-permissions', () => ({
      resolveMembershipPermissionList: mockTeamPermissions
    }))

    mockGetTeamSessions = mock(async () => ({
      sessions: [
        { id: SESSION_ID, date: '2026-12-01', matches: [], links: [] }
      ],
      unassignedMatchCount: 0
    }))
    mockCreateTeamSessionsFromMatches = mock(async () => ({
      createdSessions: 2,
      assignedMatches: 5
    }))
    mockAddSessionLink = mock(async () => ({
      link: { id: LINK_ID, title: 'VOD', url: 'https://example.com/vod' }
    }))
    mockRemoveSessionLink = mock(async () => ({ link: { id: LINK_ID } }))

    await moduleMocker.mock('@/use-cases/user', () => ({
      getTeamSessions: mockGetTeamSessions,
      createTeamSessionsFromMatches: mockCreateTeamSessionsFromMatches,
      addSessionLink: mockAddSessionLink,
      removeSessionLink: mockRemoveSessionLink
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  describe('GET /', () => {
    it('returns the team sessions to a member', async () => {
      const res = await get(createApp(), SESSIONS_URL)

      expect(res.status).toBe(HttpStatus.OK)
      expect(mockGetTeamSessions).toHaveBeenCalledWith(TEST_TEAM_ID)
      expect((await res.json()).sessions).toHaveLength(1)
    })

    it('returns 403 when membership lacks view permission', async () => {
      mockTeamPermissions.mockImplementation(async () => [])

      const res = await get(createApp(), SESSIONS_URL)

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
      expect(mockGetTeamSessions).not.toHaveBeenCalled()
    })
  })

  describe('POST /from-matches', () => {
    it('creates sessions for an admin', async () => {
      const res = await post(createApp(asAdmin), `${SESSIONS_URL}/from-matches`)

      expect(res.status).toBe(HttpStatus.OK)
      expect(mockCreateTeamSessionsFromMatches).toHaveBeenCalledWith(
        TEST_TEAM_ID
      )
      expect(await res.json()).toEqual({
        createdSessions: 2,
        assignedMatches: 5
      })
    })

    it('returns 403 for a regular user', async () => {
      const res = await post(createApp(), `${SESSIONS_URL}/from-matches`)

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
      expect(mockCreateTeamSessionsFromMatches).not.toHaveBeenCalled()
    })
  })

  describe('POST /:sessionId/links', () => {
    const body = { title: ' VOD ', url: 'https://example.com/vod' }

    it('adds a link for an admin', async () => {
      const res = await post(createApp(asAdmin), LINKS_URL, body)

      expect(res.status).toBe(HttpStatus.CREATED)
      expect(mockAddSessionLink).toHaveBeenCalledWith(
        TEST_TEAM_ID,
        SESSION_ID,
        testUuids.ADMIN_1,
        { title: 'VOD', url: 'https://example.com/vod' }
      )
    })

    it('returns 403 for a regular user', async () => {
      const res = await post(createApp(), LINKS_URL, body)

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
      expect(mockAddSessionLink).not.toHaveBeenCalled()
    })

    it('rejects a non-https url', async () => {
      const res = await post(createApp(asAdmin), LINKS_URL, {
        title: 'VOD',
        url: 'http://example.com/vod'
      })

      expect(res.status).toBe(HttpStatus.BAD_REQUEST)
      expect(mockAddSessionLink).not.toHaveBeenCalled()
    })

    it('rejects an empty title', async () => {
      const res = await post(createApp(asAdmin), LINKS_URL, {
        title: '  ',
        url: 'https://example.com/vod'
      })

      expect(res.status).toBe(HttpStatus.BAD_REQUEST)
      expect(mockAddSessionLink).not.toHaveBeenCalled()
    })

    it('rejects an invalid session id', async () => {
      const res = await post(
        createApp(asAdmin),
        `${SESSIONS_URL}/not-a-uuid/links`,
        body
      )

      expect(res.status).toBe(HttpStatus.BAD_REQUEST)
      expect(mockAddSessionLink).not.toHaveBeenCalled()
    })
  })

  describe('DELETE /:sessionId/links/:linkId', () => {
    it('removes a link for an admin', async () => {
      const res = await del(createApp(asAdmin), `${LINKS_URL}/${LINK_ID}`)

      expect(res.status).toBe(HttpStatus.OK)
      expect(mockRemoveSessionLink).toHaveBeenCalledWith(
        TEST_TEAM_ID,
        SESSION_ID,
        LINK_ID
      )
    })

    it('returns 403 for a regular user', async () => {
      const res = await del(createApp(), `${LINKS_URL}/${LINK_ID}`)

      expect(res.status).toBe(HttpStatus.FORBIDDEN)
      expect(mockRemoveSessionLink).not.toHaveBeenCalled()
    })
  })
})
