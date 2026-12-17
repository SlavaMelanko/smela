import { toMatch } from '../adapter'
import {
  durationMinutes,
  formatKda,
  getOwner,
  getResult,
  getScore,
  mapAbbr,
  MatchResult,
  toMapName
} from '../match'
import {
  draw,
  lossOnWorkshopMap,
  OWNER_STEAM_ID,
  winOnAimMap,
  winWithBots
} from '../matches.mock'

const OWNER = OWNER_STEAM_ID
const STRANGER = '76561198000000001'

describe('getOwner', () => {
  it('finds the owner across teams', () => {
    expect(getOwner(toMatch(lossOnWorkshopMap, OWNER))).toMatchObject({
      steamId: OWNER
    })
  })

  it('returns undefined without an owner', () => {
    expect(getOwner(toMatch(draw, STRANGER))).toBeUndefined()
  })
})

describe('getScore', () => {
  it.each([
    ['owner on CT', winWithBots, [3, 2]],
    ['owner on T', lossOnWorkshopMap, [9, 13]],
    ['owner on T, win', winOnAimMap, [16, 4]]
  ])('puts the owner first: %s', (_, raw, expected) => {
    expect(getScore(toMatch(raw, OWNER))).toEqual(expected)
  })

  it('puts CT first without an owner', () => {
    expect(getScore(toMatch(lossOnWorkshopMap, STRANGER))).toEqual([13, 9])
  })
})

describe('getResult', () => {
  it.each([
    [winWithBots, MatchResult.Win],
    [lossOnWorkshopMap, MatchResult.Loss],
    [draw, MatchResult.Draw]
  ])('returns the owner result for %#', (raw, expected) => {
    expect(getResult(toMatch(raw, OWNER))).toBe(expected)
  })

  it('returns null without an owner', () => {
    expect(getResult(toMatch(draw, STRANGER))).toBeNull()
  })
})

describe('formatKda', () => {
  it('joins kills, deaths and assists', () => {
    expect(formatKda({ kills: 15, deaths: 2, assists: 0 })).toBe('15/2/0')
  })
})

describe('mapAbbr', () => {
  it.each([
    [{ id: 'de_dust2', name: 'Dust II' }, 'DUS'],
    [{ id: 'de_dust2' }, 'DUS'],
    [{ id: '3121217565', name: 'aim_redline' }, 'AIM']
  ])('abbreviates %o', (map, expected) => {
    expect(mapAbbr(map)).toBe(expected)
  })
})

describe('durationMinutes', () => {
  it('rounds to whole minutes', () => {
    expect(
      durationMinutes('2026-12-04T14:56:00Z', '2026-12-04T15:10:20Z')
    ).toBe(14)
  })

  it('returns null when the match has not ended', () => {
    expect(durationMinutes('2026-12-04T14:56:00Z', null)).toBeNull()
  })
})

describe('toMapName', () => {
  it.each([
    ['de_dust2', 'Dust2'],
    ['de_concrete_d', 'Concrete D'],
    ['mirror_de_inferno', 'Mirror De Inferno'],
    ['nukesunset', 'Nukesunset'],
    ['Nuke Sunset', 'Nuke Sunset']
  ])('names %s as %s', (text, expected) => {
    expect(toMapName(text)).toBe(expected)
  })
})
