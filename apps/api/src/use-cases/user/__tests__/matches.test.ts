import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn
} from 'bun:test'

import type { matchRepo, StandardMatch, workshopMapRepo } from '@/data'

import { ModuleMocker, TEST_TEAM_ID } from '@/__tests__'
import { env } from '@/env'
import { ErrorCode } from '@/errors'

import {
  getStandardTeamMatch,
  getStandardTeamMatches,
  getTeamMatchAvatars
} from '../matches'

const match = (overrides: Partial<StandardMatch>): StandardMatch => ({
  id: 'match',
  mapName: 'de_dust2',
  workshopId: null,
  mode: 'competitive',
  ctScore: 13,
  tScore: 7,
  startedAt: new Date('2026-12-16T19:00:00Z'),
  endedAt: new Date('2026-12-16T19:48:40Z'),
  players: [],
  ...overrides
})

describe('getStandardTeamMatches', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  let mockWorkshopMapRepo: any

  beforeEach(async () => {
    mockWorkshopMapRepo = {
      findByIds: mock(async () => [
        {
          workshopId: 1,
          title: 'Basalt',
          imageUrls: ['https://img/1'],
          rating: 4.5,
          syncedAt: new Date()
        }
      ])
    } satisfies Partial<typeof workshopMapRepo>

    await moduleMocker.mock('@/data', () => ({
      matchRepo: {
        findStandardTeamMatches: mock(async () => [
          match({ id: 'm1', mapName: 'de_basalt', workshopId: 1 }),
          match({ id: 'm2' })
        ])
      } satisfies Partial<typeof matchRepo>,
      workshopMapRepo: mockWorkshopMapRepo
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('adds the cached map details to workshop matches', async () => {
    const { matches, stale } = await getStandardTeamMatches(TEST_TEAM_ID)

    expect(stale).toBe(false)
    expect(matches.map(({ workshopMap }) => workshopMap)).toEqual([
      { title: 'Basalt', imageUrls: ['https://img/1'], rating: 4.5 },
      null
    ])
  })

  it('finds matches by map title or name', async () => {
    const byTitle = await getStandardTeamMatches(TEST_TEAM_ID, {
      search: 'BASALT'
    })
    const byName = await getStandardTeamMatches(TEST_TEAM_ID, {
      search: 'dust 2'
    })

    expect(byTitle.matches.map(({ id }) => id)).toEqual(['m1'])
    expect(byName.matches.map(({ id }) => id)).toEqual(['m2'])
  })

  it('is stale when a workshop map was never synced', async () => {
    mockWorkshopMapRepo.findByIds.mockImplementation(async () => [])

    const { matches, stale } = await getStandardTeamMatches(TEST_TEAM_ID)

    expect(stale).toBe(true)
    expect(matches[0]?.workshopMap).toBeNull()
  })
})

describe('getStandardTeamMatch', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  let mockFindMatch: any

  beforeEach(async () => {
    mockFindMatch = mock(async () => match({ id: 'm1', workshopId: 1 }))

    await moduleMocker.mock('@/data', () => ({
      matchRepo: {
        findStandardTeamMatch: mockFindMatch
      } satisfies Partial<typeof matchRepo>,
      workshopMapRepo: {
        findByIds: mock(async () => [
          {
            workshopId: 1,
            title: 'Basalt',
            imageUrls: ['https://img/1'],
            rating: 4.5,
            syncedAt: new Date()
          }
        ])
      } satisfies Partial<typeof workshopMapRepo>
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('returns the team match with the cached map details', async () => {
    const result = await getStandardTeamMatch(TEST_TEAM_ID, 'm1')

    expect(mockFindMatch).toHaveBeenCalledWith(TEST_TEAM_ID, 'm1')
    expect(result.match).toMatchObject({
      id: 'm1',
      workshopMap: {
        title: 'Basalt',
        imageUrls: ['https://img/1'],
        rating: 4.5
      }
    })
  })

  it('rejects when the team has no such match', async () => {
    mockFindMatch.mockImplementation(async () => undefined)

    await expect(
      getStandardTeamMatch(TEST_TEAM_ID, 'm1')
    ).rejects.toMatchObject({
      code: ErrorCode.NotFound
    })
  })
})

describe('getTeamMatchAvatars', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)
  const originalKey = env.STEAM_WEB_API_KEY

  let mockFindSteamIds: any
  let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>>

  beforeEach(async () => {
    env.STEAM_WEB_API_KEY = 'A'.repeat(32)
    fetchSpy = spyOn(globalThis, 'fetch')
    mockFindSteamIds = mock(async () => ['1', '2'])

    await moduleMocker.mock('@/data', () => ({
      matchRepo: { findTeamMatchSteamIds: mockFindSteamIds }
    }))
  })

  afterEach(async () => {
    env.STEAM_WEB_API_KEY = originalKey
    fetchSpy.mockRestore()
    await moduleMocker.clear()
  })

  it('returns a medium avatar URL per Steam id', async () => {
    fetchSpy.mockResolvedValueOnce(
      Response.json({
        response: { players: [{ steamid: '1', avatarhash: 'abc' }] }
      })
    )

    expect(await getTeamMatchAvatars(TEST_TEAM_ID)).toEqual({
      avatars: { 1: 'https://avatars.steamstatic.com/abc_medium.jpg' }
    })
    expect(mockFindSteamIds).toHaveBeenCalledWith(TEST_TEAM_ID)
  })

  it('skips Steam when the matches have no Steam players', async () => {
    mockFindSteamIds.mockImplementation(async () => [])

    expect(await getTeamMatchAvatars(TEST_TEAM_ID)).toEqual({ avatars: {} })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('returns no avatars when Steam fails', async () => {
    fetchSpy.mockResolvedValueOnce(new Response(null, { status: 500 }))

    expect(await getTeamMatchAvatars(TEST_TEAM_ID)).toEqual({ avatars: {} })
  })

  it('returns no avatars when Steam is not configured', async () => {
    env.STEAM_WEB_API_KEY = undefined

    expect(await getTeamMatchAvatars(TEST_TEAM_ID)).toEqual({ avatars: {} })
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
