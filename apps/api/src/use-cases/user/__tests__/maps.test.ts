import { MapPeriod, MapSort } from '@smela/contracts'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn
} from 'bun:test'

import type { MapPlay, mapRepo, workshopMapRepo } from '@/data'

import { ModuleMocker, TEST_TEAM_ID } from '@/__tests__'
import { env } from '@/env'

import {
  getLegacyMaps,
  getLegacyWorkshopMaps,
  getTeamMaps,
  getTeamWorkshopMaps,
  toTeamMaps
} from '../maps'

describe('toTeamMaps', () => {
  const play = (overrides: Partial<MapPlay>): MapPlay => ({
    name: 'de_dust2',
    workshopId: null,
    matchId: 'match',
    playedAt: new Date('2026-12-16T19:48:40Z'),
    ...overrides
  })

  it('keeps one map per name in the order of its last play', () => {
    const maps = toTeamMaps([
      play({ matchId: 'newest' }),
      play({ name: 'de_mirage', matchId: 'mirage' }),
      play({ matchId: 'oldest' })
    ])

    expect(maps).toEqual([
      {
        name: 'de_dust2',
        workshopId: null,
        plays: [
          { matchId: 'newest', playedAt: expect.any(Date) },
          { matchId: 'oldest', playedAt: expect.any(Date) }
        ]
      },
      {
        name: 'de_mirage',
        workshopId: null,
        plays: [{ matchId: 'mirage', playedAt: expect.any(Date) }]
      }
    ])
  })

  it('keeps a workshop remake apart from the official map of the same name', () => {
    const maps = toTeamMaps([play({}), play({ workshopId: '1' })])

    expect(maps.map(map => map.workshopId)).toEqual([null, '1'])
  })
})

describe('getTeamMaps', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)
  const filter = { period: MapPeriod.All, sort: MapSort.Recent }
  const playedAt = new Date('2026-12-16T19:48:40Z')

  let mockMapRepo: any
  let mockWorkshopMapRepo: any

  beforeEach(async () => {
    mockMapRepo = {
      findTeamMapPlays: mock(async () => [
        { name: 'basalt', workshopId: '1', matchId: 'm1', playedAt },
        { name: 'de_dust2', workshopId: null, matchId: 'm2', playedAt }
      ])
    } satisfies Partial<typeof mapRepo>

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
      mapRepo: mockMapRepo,
      workshopMapRepo: mockWorkshopMapRepo
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('adds the cached Steam details to workshop maps', async () => {
    expect(await getTeamMaps(TEST_TEAM_ID, filter)).toEqual({
      maps: [
        {
          name: 'basalt',
          workshopId: '1',
          title: 'Basalt',
          imageUrls: ['https://img/1'],
          rating: 4.5,
          plays: [{ matchId: 'm1', playedAt }]
        },
        {
          name: 'de_dust2',
          workshopId: null,
          title: null,
          imageUrls: [],
          rating: null,
          plays: [{ matchId: 'm2', playedAt }]
        }
      ],
      stale: false
    })
    expect(mockWorkshopMapRepo.findByIds).toHaveBeenCalledWith(['1'])
  })

  it('is stale when a workshop map was never synced', async () => {
    mockWorkshopMapRepo.findByIds.mockImplementation(async () => [])

    const { maps, stale } = await getTeamMaps(TEST_TEAM_ID, filter)

    expect(stale).toBe(true)
    expect(maps[0]).toMatchObject({ title: null, imageUrls: [], rating: null })
  })
})

describe('getLegacyMaps', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  beforeEach(async () => {
    await moduleMocker.mock('@/data', () => ({
      workshopMapRepo: {
        findByIds: mock(async (ids: string[]) =>
          ids.map(id => ({
            workshopId: Number(id),
            title: 'Steam title',
            imageUrls: [],
            rating: 1,
            syncedAt: new Date()
          }))
        )
      } satisfies Partial<typeof workshopMapRepo>
    }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('keeps our own rating, even when a map has none', async () => {
    const { maps, stale } = await getLegacyMaps({
      period: MapPeriod.All,
      sort: MapSort.Recent
    })

    expect(stale).toBe(false)
    expect(maps.every(map => map.title === 'Steam title')).toBe(true)
    expect(maps.some(map => map.rating === 5)).toBe(true)
    expect(maps.some(map => map.rating === 1)).toBe(false)
  })
})

describe('getTeamWorkshopMaps', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)
  const originalKey = env.STEAM_WEB_API_KEY

  let mockFindWorkshopIds: any
  let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>>

  beforeEach(async () => {
    env.STEAM_WEB_API_KEY = 'A'.repeat(32)
    fetchSpy = spyOn(globalThis, 'fetch')
    mockFindWorkshopIds = mock(async () => ['3070284539'])

    await moduleMocker.mock('@/data', () => ({
      mapRepo: { findTeamWorkshopIds: mockFindWorkshopIds }
    }))
  })

  afterEach(async () => {
    env.STEAM_WEB_API_KEY = originalKey
    fetchSpy.mockRestore()
    await moduleMocker.clear()
  })

  it('returns the title, image, and rating per workshop id', async () => {
    fetchSpy.mockResolvedValueOnce(
      Response.json({
        response: {
          publishedfiledetails: [
            {
              publishedfileid: '3070284539',
              result: 1,
              title: 'Basalt',
              preview_url: 'https://img/1',
              vote_data: { score: 1, votes_up: 10, votes_down: 0 }
            }
          ]
        }
      })
    )

    expect(await getTeamWorkshopMaps(TEST_TEAM_ID)).toEqual({
      maps: {
        3070284539: { title: 'Basalt', imageUrl: 'https://img/1', rating: 5 }
      }
    })
    expect(mockFindWorkshopIds).toHaveBeenCalledWith(TEST_TEAM_ID)
  })

  it('skips Steam when no map is on the workshop', async () => {
    mockFindWorkshopIds.mockImplementation(async () => [])

    expect(await getTeamWorkshopMaps(TEST_TEAM_ID)).toEqual({ maps: {} })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('returns no maps when Steam fails', async () => {
    fetchSpy.mockResolvedValueOnce(new Response(null, { status: 500 }))

    expect(await getTeamWorkshopMaps(TEST_TEAM_ID)).toEqual({ maps: {} })
  })

  it('returns no maps when Steam is not configured', async () => {
    env.STEAM_WEB_API_KEY = undefined

    expect(await getTeamWorkshopMaps(TEST_TEAM_ID)).toEqual({ maps: {} })
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

describe('getLegacyWorkshopMaps', () => {
  const originalKey = env.STEAM_WEB_API_KEY

  let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>>

  beforeEach(() => {
    env.STEAM_WEB_API_KEY = 'A'.repeat(32)
    fetchSpy = spyOn(globalThis, 'fetch')
  })

  afterEach(() => {
    env.STEAM_WEB_API_KEY = originalKey
    fetchSpy.mockRestore()
  })

  it('returns the title and image without the Steam rating', async () => {
    // The legacy ids take several Steam calls, and a body is read once
    const steamResponse = async () =>
      Response.json({
        response: {
          publishedfiledetails: [
            {
              publishedfileid: '3329258290',
              result: 1,
              title: 'Basalt',
              preview_url: 'https://img/1',
              vote_data: { score: 1, votes_up: 10, votes_down: 0 }
            }
          ]
        }
      })

    fetchSpy.mockImplementation(steamResponse as unknown as typeof fetch)

    const { maps } = await getLegacyWorkshopMaps(TEST_TEAM_ID)

    expect(maps).toEqual({
      3329258290: { title: 'Basalt', imageUrl: 'https://img/1', rating: null }
    })
  })
})
