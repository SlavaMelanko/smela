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
import { AppError, ErrorCode } from '@/errors'
import { HttpStatus } from '@/net/http'
import { Permission, Role } from '@/types'

import { teamsRoute } from '../../../..'

describe('user GET /teams/:teamId/matches/:matchId', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const MATCH_ID = testUuids.USER_2
  const MATCHES_URL = `/api/v1/user/verified/teams/${TEST_TEAM_ID}/matches`
  const MATCH_URL = `${MATCHES_URL}/${MATCH_ID}`

  let app: Hono
  let mockTeamPermissions: any
  let mockGetStandardTeamMatch: any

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

    mockGetStandardTeamMatch = mock(async () => ({ match: { id: MATCH_ID } }))

    await moduleMocker.mock('@/use-cases/user', () => ({
      getStandardTeamMatch: mockGetStandardTeamMatch
    }))

    app = createTestApp('/api/v1/user/verified', teamsRoute, [
      withClaims({ id: testUuids.USER_1, role: Role.User, permissions: [] })
    ])
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('returns the match', async () => {
    const res = await get(app, MATCH_URL)

    expect(res.status).toBe(HttpStatus.OK)
    expect(mockGetStandardTeamMatch).toHaveBeenCalledWith(
      TEST_TEAM_ID,
      MATCH_ID
    )
    expect(await res.json()).toEqual({ match: { id: MATCH_ID } })
  })

  it('rejects invalid match id', async () => {
    const res = await get(app, `${MATCHES_URL}/not-a-uuid`)

    expect(res.status).toBe(HttpStatus.BAD_REQUEST)
    expect(mockGetStandardTeamMatch).not.toHaveBeenCalled()
  })

  it('returns 403 when membership lacks view permission', async () => {
    mockTeamPermissions.mockImplementation(async () => [])

    const res = await get(app, MATCH_URL)

    expect(res.status).toBe(HttpStatus.FORBIDDEN)
    expect(mockGetStandardTeamMatch).not.toHaveBeenCalled()
  })

  it('returns 404 when the team has no such match', async () => {
    mockGetStandardTeamMatch.mockImplementation(async () => {
      throw new AppError(ErrorCode.NotFound)
    })

    const res = await get(app, MATCH_URL)

    expect(res.status).toBe(HttpStatus.NOT_FOUND)
  })
})
