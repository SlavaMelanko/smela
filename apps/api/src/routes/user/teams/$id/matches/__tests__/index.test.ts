import type { Hono } from 'hono'

import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import {
  buildTeam,
  createTeamAccessRepoMock,
  createTestApp,
  get,
  ModuleMocker,
  TEST_TEAM_ID,
  testUuids,
  withClaims
} from '@/__tests__'
import { HttpStatus } from '@/net/http'
import { Permission, Role } from '@/types'

import { teamsRoute } from '../../..'

describe('user GET /teams/:teamId/matches', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const MATCHES_URL = `/api/v1/user/verified/teams/${TEST_TEAM_ID}/matches`

  let app: Hono
  let mockTeamPermissions: any
  let mockMatches: any[]
  let mockGetStandardTeamMatches: any
  let mockGetTeamMatchAvatars: any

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

    mockMatches = [{ id: testUuids.USER_1, mapName: 'de_dust2', players: [] }]
    mockGetStandardTeamMatches = mock(async () => ({
      matches: mockMatches,
      stale: false
    }))

    mockGetTeamMatchAvatars = mock(async () => ({
      avatars: { '76561198000000000': 'avatar' }
    }))

    await moduleMocker.mock('@/use-cases/user', () => ({
      getStandardTeamMatches: mockGetStandardTeamMatches,
      getTeamMatchAvatars: mockGetTeamMatchAvatars
    }))

    app = createTestApp('/api/v1/user/verified', teamsRoute, [
      withClaims({ id: testUuids.USER_1, role: Role.User, permissions: [] })
    ])
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('returns the team matches', async () => {
    const res = await get(app, MATCHES_URL)

    expect(res.status).toBe(HttpStatus.OK)
    expect(mockGetStandardTeamMatches).toHaveBeenCalledWith(TEST_TEAM_ID, {})
    expect(await res.json()).toEqual({ matches: mockMatches, stale: false })
  })

  it('passes the trimmed search', async () => {
    const res = await get(app, `${MATCHES_URL}?search=%20dust%20`)

    expect(res.status).toBe(HttpStatus.OK)
    expect(mockGetStandardTeamMatches).toHaveBeenCalledWith(TEST_TEAM_ID, {
      search: 'dust'
    })
  })

  it('rejects a search over 100 characters', async () => {
    const res = await get(app, `${MATCHES_URL}?search=${'a'.repeat(101)}`)

    expect(res.status).toBe(HttpStatus.BAD_REQUEST)
    expect(mockGetStandardTeamMatches).not.toHaveBeenCalled()
  })

  it('rejects invalid team id', async () => {
    const res = await get(app, '/api/v1/user/verified/teams/not-a-uuid/matches')

    expect(res.status).toBe(HttpStatus.BAD_REQUEST)
    expect(mockGetStandardTeamMatches).not.toHaveBeenCalled()
  })

  it('returns 403 when membership lacks view permission', async () => {
    mockTeamPermissions.mockImplementation(async () => [])

    const res = await get(app, MATCHES_URL)

    expect(res.status).toBe(HttpStatus.FORBIDDEN)
    expect(mockGetStandardTeamMatches).not.toHaveBeenCalled()
  })

  it('returns the avatars of match players', async () => {
    const res = await get(app, `${MATCHES_URL}/avatars`)

    expect(res.status).toBe(HttpStatus.OK)
    expect(mockGetTeamMatchAvatars).toHaveBeenCalledWith(TEST_TEAM_ID)
    expect(await res.json()).toEqual({
      avatars: { '76561198000000000': 'avatar' }
    })
  })

  it('returns 403 for avatars when membership lacks view permission', async () => {
    mockTeamPermissions.mockImplementation(async () => [])

    const res = await get(app, `${MATCHES_URL}/avatars`)

    expect(res.status).toBe(HttpStatus.FORBIDDEN)
    expect(mockGetTeamMatchAvatars).not.toHaveBeenCalled()
  })
})
