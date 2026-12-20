import { MapPeriod, MapSort } from '@smela/contracts'
import { describe, expect, it } from 'bun:test'

import type { MapView } from '../map-list'

import { toMapList } from '../map-list'

const NOW = new Date('2026-12-20T12:00:00Z').getTime()
const DAY_MS = 86_400_000

const daysAgo = (count: number) => new Date(NOW - count * DAY_MS)

const map = (overrides: Partial<MapView>): MapView => ({
  name: 'de_dust2',
  workshopId: null,
  title: null,
  imageUrls: [],
  rating: null,
  plays: [{ matchId: 'match', playedAt: daysAgo(1) }],
  ...overrides
})

const allTime = { period: MapPeriod.All, sort: MapSort.Recent }

const names = (maps: MapView[]) => maps.map(({ name }) => name)

describe('toMapList', () => {
  it('keeps the given order and every play by default', () => {
    const maps = [map({ name: 'b' }), map({ name: 'a' })]

    expect(toMapList(maps, allTime, NOW)).toEqual(maps)
  })

  it('finds a map by its name or title, ignoring case and separators', () => {
    const maps = [
      map({ name: 'de_dust2' }),
      map({ name: 'wingman_1', title: 'Dust 2 - Wingman' }),
      map({ name: 'de_mirage' })
    ]

    expect(
      names(toMapList(maps, { ...allTime, search: 'DUST 2' }, NOW))
    ).toEqual(['de_dust2', 'wingman_1'])
  })

  it('ignores a search without letters or digits', () => {
    const maps = [map({ name: 'a' }), map({ name: 'b' })]

    expect(toMapList(maps, { ...allTime, search: '%_' }, NOW)).toHaveLength(2)
  })

  it('keeps only the plays of the period, and keeps maps without them', () => {
    const maps = [
      map({
        name: 'recent',
        plays: [
          { matchId: 'new', playedAt: daysAgo(5) },
          { matchId: 'old', playedAt: daysAgo(40) }
        ]
      }),
      map({ name: 'old', plays: [{ matchId: 'old', playedAt: daysAgo(60) }] })
    ]

    const list = toMapList(maps, { ...allTime, period: MapPeriod.Month }, NOW)

    expect(
      list.map(({ plays }) => plays.map(({ matchId }) => matchId))
    ).toEqual([['new'], []])
  })

  it('sorts by plays in the period, keeping the recent order on ties', () => {
    const twoPlays = [
      { matchId: 'm1', playedAt: daysAgo(1) },
      { matchId: 'm2', playedAt: daysAgo(2) }
    ]
    const maps = [
      map({ name: 'a' }),
      map({ name: 'b', plays: twoPlays }),
      map({ name: 'c' })
    ]

    expect(
      names(toMapList(maps, { ...allTime, sort: MapSort.MostPlayed }, NOW))
    ).toEqual(['b', 'a', 'c'])
  })

  it('sorts by rating with unrated maps last', () => {
    const maps = [
      map({ name: 'unrated' }),
      map({ name: 'three', rating: 3 }),
      map({ name: 'five', rating: 5 })
    ]

    expect(
      names(toMapList(maps, { ...allTime, sort: MapSort.TopRated }, NOW))
    ).toEqual(['five', 'three', 'unrated'])
  })
})
