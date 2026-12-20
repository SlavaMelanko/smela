import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn
} from 'bun:test'

import type { WorkshopMapRecord, workshopMapRepo } from '@/data'

import { ModuleMocker, TEST_TEAM_ID } from '@/__tests__'
import { env } from '@/env'

import { findStaleWorkshopIds, refreshWorkshopMaps } from '../workshop-maps'

const HOUR_MS = 3_600_000

const record = (
  workshopId: number,
  syncedAt: Date = new Date()
): WorkshopMapRecord => ({
  workshopId,
  title: 'Cached',
  imageUrls: [],
  rating: null,
  syncedAt
})

const hoursAgo = (count: number) => new Date(Date.now() - count * HOUR_MS)

describe('findStaleWorkshopIds', () => {
  it('returns ids never synced or synced over a day ago', () => {
    const records = [record(1, hoursAgo(1)), record(2, hoursAgo(25))]

    expect(findStaleWorkshopIds(['1', '2', '3'], records)).toEqual(['2', '3'])
  })
})

describe('refreshWorkshopMaps', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)
  const originalKey = env.STEAM_WEB_API_KEY

  let mockWorkshopMapRepo: any
  let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>>

  beforeEach(async () => {
    env.STEAM_WEB_API_KEY = 'A'.repeat(32)
    fetchSpy = spyOn(globalThis, 'fetch')

    mockWorkshopMapRepo = {
      findByIds: mock(async () => [record(1), record(2, hoursAgo(25))]),
      upsert: mock(async () => {})
    } satisfies Partial<typeof workshopMapRepo>

    await moduleMocker.mock('@/data', () => ({
      workshopMapRepo: mockWorkshopMapRepo
    }))
  })

  afterEach(async () => {
    env.STEAM_WEB_API_KEY = originalKey
    fetchSpy.mockRestore()
    await moduleMocker.clear()
  })

  it('syncs only stale maps, and stores removed ones empty', async () => {
    fetchSpy.mockResolvedValueOnce(
      Response.json({
        response: {
          publishedfiledetails: [
            {
              publishedfileid: '2',
              result: 1,
              title: 'Basalt',
              preview_url: 'https://img/2'
            },
            { publishedfileid: '3', result: 9 }
          ]
        }
      })
    )

    const result = await refreshWorkshopMaps(['1', '2', '3', '2'], TEST_TEAM_ID)

    expect(result).toEqual({ refreshed: 2 })
    expect(mockWorkshopMapRepo.upsert).toHaveBeenCalledWith([
      {
        workshopId: 2,
        title: 'Basalt',
        imageUrls: ['https://img/2'],
        rating: null
      },
      { workshopId: 3, title: null, imageUrls: [], rating: null }
    ])
  })

  it('keeps the cached copy of a map Steam leaves out', async () => {
    fetchSpy.mockResolvedValueOnce(
      Response.json({
        response: {
          publishedfiledetails: [{ publishedfileid: '2', result: 2 }]
        }
      })
    )

    await refreshWorkshopMaps(['2'], TEST_TEAM_ID)

    expect(mockWorkshopMapRepo.upsert).toHaveBeenCalledWith([
      { workshopId: 2, title: 'Cached', imageUrls: [], rating: null }
    ])
  })

  it('skips Steam when every map is fresh', async () => {
    const result = await refreshWorkshopMaps(['1'], TEST_TEAM_ID)

    expect(result).toEqual({ refreshed: 0 })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('keeps the cached copy when Steam fails', async () => {
    fetchSpy.mockResolvedValueOnce(new Response(null, { status: 500 }))

    const result = await refreshWorkshopMaps(['2'], TEST_TEAM_ID)

    expect(result).toEqual({ refreshed: 0 })
    expect(mockWorkshopMapRepo.upsert).not.toHaveBeenCalled()
  })
})
