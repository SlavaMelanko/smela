import { MapPeriod, MapSort } from '@smela/contracts'
import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import type { MapPlay, mapRepo, workshopMapRepo } from '@/data'

import { ModuleMocker, TEST_TEAM_ID } from '@/__tests__'

import { getLegacyMaps, getTeamMaps, toTeamMaps } from '../maps'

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
