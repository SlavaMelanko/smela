import { MapSort, sortMaps } from '../map'

const maps = [
  { key: 'a', rating: 3 },
  { key: 'b', rating: null },
  { key: 'c', rating: 4.5 },
  { key: 'd', rating: 3 }
]

describe('sortMaps', () => {
  it('keeps the given order for most recent', () => {
    expect(sortMaps(maps, MapSort.Recent)).toEqual(maps)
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
