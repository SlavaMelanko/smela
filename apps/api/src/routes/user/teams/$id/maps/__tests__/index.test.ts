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

describe('user GET /teams/:teamId/maps', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const MAPS_URL = `/api/v1/user/verified/teams/${TEST_TEAM_ID}/maps`
  const maps = [
    {
      name: 'de_dust2',
      workshopId: null,
      plays: [{ matchId: testUuids.USER_1, playedAt: '2026-12-16T19:48:40Z' }]
    }
  ]
  const legacyMaps = [
    {
      name: 'Basalt',
      workshopId: '3329258290',
      rating: 5,
      plays: [{ matchId: null, playedAt: '2026-12-05T13:51:34.686Z' }]
    }
  ]
  const workshopMap = { title: 'Basalt', imageUrl: 'image', rating: 4 }

  let app: Hono
  let mockTeamPermissions: any
  let mockGetTeamMaps: any
  let mockGetTeamWorkshopMaps: any
  let mockGetLegacyMaps: any
  let mockGetLegacyWorkshopMaps: any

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

    mockGetTeamMaps = mock(async () => ({ maps }))
    mockGetTeamWorkshopMaps = mock(async () => ({
      maps: { 3070284539: workshopMap }
    }))

    mockGetLegacyMaps = mock(() => ({ maps: legacyMaps }))
    mockGetLegacyWorkshopMaps = mock(async () => ({
      maps: { 3329258290: { ...workshopMap, rating: null } }
    }))

    await moduleMocker.mock('@/use-cases/user', () => ({
      getLegacyMaps: mockGetLegacyMaps,
      getLegacyWorkshopMaps: mockGetLegacyWorkshopMaps,
      getTeamMaps: mockGetTeamMaps,
      getTeamWorkshopMaps: mockGetTeamWorkshopMaps
    }))

    app = createTestApp('/api/v1/user/verified', teamsRoute, [
      withClaims({ id: testUuids.USER_1, role: Role.User, permissions: [] })
    ])
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('returns the team maps', async () => {
    const res = await get(app, MAPS_URL)

    expect(res.status).toBe(HttpStatus.OK)
    expect(mockGetTeamMaps).toHaveBeenCalledWith(TEST_TEAM_ID)
    expect(await res.json()).toEqual({ maps })
  })

  it('rejects invalid team id', async () => {
    const res = await get(app, '/api/v1/user/verified/teams/not-a-uuid/maps')

    expect(res.status).toBe(HttpStatus.BAD_REQUEST)
    expect(mockGetTeamMaps).not.toHaveBeenCalled()
  })

  it('returns 403 when membership lacks view permission', async () => {
    mockTeamPermissions.mockImplementation(async () => [])

    const res = await get(app, MAPS_URL)

    expect(res.status).toBe(HttpStatus.FORBIDDEN)
    expect(mockGetTeamMaps).not.toHaveBeenCalled()
  })

  it('returns the workshop maps', async () => {
    const res = await get(app, `${MAPS_URL}/steam`)

    expect(res.status).toBe(HttpStatus.OK)
    expect(mockGetTeamWorkshopMaps).toHaveBeenCalledWith(TEST_TEAM_ID)
    expect(await res.json()).toEqual({ maps: { 3070284539: workshopMap } })
  })

  it('returns 403 for workshop maps when membership lacks view permission', async () => {
    mockTeamPermissions.mockImplementation(async () => [])

    const res = await get(app, `${MAPS_URL}/steam`)

    expect(res.status).toBe(HttpStatus.FORBIDDEN)
    expect(mockGetTeamWorkshopMaps).not.toHaveBeenCalled()
  })
  it('returns the legacy maps', async () => {
    const res = await get(app, `${MAPS_URL}/legacy`)

    expect(res.status).toBe(HttpStatus.OK)
    expect(await res.json()).toEqual({ maps: legacyMaps })
  })

  it('returns 403 for legacy maps when membership lacks view permission', async () => {
    mockTeamPermissions.mockImplementation(async () => [])

    const res = await get(app, `${MAPS_URL}/legacy`)

    expect(res.status).toBe(HttpStatus.FORBIDDEN)
    expect(mockGetLegacyMaps).not.toHaveBeenCalled()
  })
  it('returns the legacy workshop maps', async () => {
    const res = await get(app, `${MAPS_URL}/legacy/steam`)

    expect(res.status).toBe(HttpStatus.OK)
    expect(mockGetLegacyWorkshopMaps).toHaveBeenCalledWith(TEST_TEAM_ID)
    expect(await res.json()).toEqual({
      maps: { 3329258290: { ...workshopMap, rating: null } }
    })
  })
})
