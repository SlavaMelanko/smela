import { toMaps } from '../adapter'

const officialMap = {
  name: 'de_dust2',
  workshopId: null,
  title: null,
  imageUrls: [],
  rating: null,
  plays: []
}

describe('toMaps', () => {
  it('keeps the order of the response', () => {
    const maps = toMaps({
      maps: [officialMap, { ...officialMap, name: 'de_mirage' }]
    })

    expect(maps.map(map => map.id)).toEqual(['de_dust2', 'de_mirage'])
  })

  it('keeps a workshop remake apart from the official map of the same name', () => {
    const remake = { ...officialMap, workshopId: '1' }

    expect(toMaps({ maps: [officialMap, remake] }).map(map => map.key)).toEqual(
      ['de_dust2', '1']
    )
  })

  it('shows the Steam title and links the workshop page', () => {
    const [map] = toMaps({
      maps: [
        {
          ...officialMap,
          name: 'nukesunset',
          workshopId: '3850735651',
          title: 'Nuke Sunset',
          imageUrls: ['https://img/1'],
          rating: 4
        }
      ]
    })

    expect(map).toMatchObject({
      name: 'Nuke Sunset',
      url: expect.stringContaining('3850735651'),
      imageUrls: ['https://img/1'],
      rating: 4
    })
  })

  it('formats the file name when there is no title', () => {
    const [map] = toMaps({ maps: [officialMap] })

    expect(map).toMatchObject({ name: 'Dust2', url: null })
  })

  it('keeps the plays with their match ids', () => {
    const plays = [{ matchId: 'm1', playedAt: '2026-01-01T10:00:00Z' }]
    const [map] = toMaps({ maps: [{ ...officialMap, plays }] })

    expect(map.plays).toEqual(plays)
  })
})
