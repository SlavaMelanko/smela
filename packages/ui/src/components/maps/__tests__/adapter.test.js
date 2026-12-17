import { toMaps } from '../adapter'

const officialMap = { name: 'de_dust2', workshopId: null, plays: [] }
const workshopMap = { name: 'nukesunset', workshopId: '3850735651', plays: [] }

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

  it('adds workshop details by workshop id', () => {
    const details = {
      title: 'Nuke Sunset',
      imageUrl: 'https://images.example/nuke.jpg',
      rating: 4
    }

    const [map] = toMaps(
      { maps: [workshopMap] },
      { workshopMaps: { 3850735651: details } }
    )

    expect(map).toMatchObject({
      name: details.title,
      imageUrl: details.imageUrl,
      rating: details.rating
    })
  })

  it('returns no maps for an empty response', () => {
    expect(toMaps({ maps: [] })).toEqual([])
  })
})
