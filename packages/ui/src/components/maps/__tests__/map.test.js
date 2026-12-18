import { MapSort, sortMaps } from '../map'

const maps = [
  { key: 'a', rating: 3, playedAt: ['2026-12-01'] },
  { key: 'b', rating: null, playedAt: ['2026-12-02', '2026-11-02'] },
  { key: 'c', rating: 4.5, playedAt: [] },
  { key: 'd', rating: 3, playedAt: ['2026-11-01'] }
]

describe('sortMaps', () => {
  it('keeps the given order for most recent', () => {
    expect(sortMaps(maps, MapSort.Recent)).toEqual(maps)
  })

  it('puts the most played first and keeps the recent order between ties', () => {
    expect(sortMaps(maps, MapSort.MostPlayed).map(map => map.key)).toEqual([
      'b',
      'a',
      'd',
      'c'
    ])
  })

  it('puts the best rated first and unrated maps last', () => {
    expect(sortMaps(maps, MapSort.TopRated).map(map => map.key)).toEqual([
      'c',
      'a',
      'd',
      'b'
    ])
  })
})
