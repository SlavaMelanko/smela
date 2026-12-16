import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn
} from 'bun:test'

import { ModuleMocker, TEST_TEAM_ID } from '@/__tests__'
import { env } from '@/env'

import { getTeamMatchAvatars, getTeamMatchMapImages } from '../matches'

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

describe('getTeamMatchMapImages', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  let mockFindWorkshopIds: any
  let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>>

  beforeEach(async () => {
    fetchSpy = spyOn(globalThis, 'fetch')
    mockFindWorkshopIds = mock(async () => ['3070284539'])

    await moduleMocker.mock('@/data', () => ({
      matchRepo: { findTeamMatchWorkshopIds: mockFindWorkshopIds }
    }))
  })

  afterEach(async () => {
    fetchSpy.mockRestore()
    await moduleMocker.clear()
  })

  it('returns a preview URL per workshop id', async () => {
    fetchSpy.mockResolvedValueOnce(
      Response.json({
        response: {
          publishedfiledetails: [
            {
              publishedfileid: '3070284539',
              result: 1,
              preview_url: 'https://img/1'
            }
          ]
        }
      })
    )

    expect(await getTeamMatchMapImages(TEST_TEAM_ID)).toEqual({
      images: { 3070284539: 'https://img/1' }
    })
    expect(mockFindWorkshopIds).toHaveBeenCalledWith(TEST_TEAM_ID)
  })

  it('skips Steam when no match has a workshop map', async () => {
    mockFindWorkshopIds.mockImplementation(async () => [])

    expect(await getTeamMatchMapImages(TEST_TEAM_ID)).toEqual({ images: {} })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('returns no images when Steam fails', async () => {
    fetchSpy.mockResolvedValueOnce(new Response(null, { status: 500 }))

    expect(await getTeamMatchMapImages(TEST_TEAM_ID)).toEqual({ images: {} })
  })
})
