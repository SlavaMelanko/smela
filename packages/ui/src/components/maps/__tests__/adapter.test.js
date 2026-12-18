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

  it('prefers our own rating over the workshop one', () => {
    const [rated, unrated] = toMaps(
      {
        maps: [
          { ...workshopMap, rating: 2 },
          { ...workshopMap, workshopId: '1' }
        ]
      },
      {
        workshopMaps: {
          1: { title: 'Mirage', imageUrl: null, rating: 4 },
          3850735651: { title: 'Nuke Sunset', imageUrl: null, rating: 4 }
        }
      }
    )

    expect(rated.rating).toBe(2)
    expect(unrated.rating).toBe(4)
  })

  it('counts all plays without a period', () => {
    const [map] = toMaps({
      maps: [{ ...officialMap, plays: [{ playedAt: '2026-01-01T10:00:00Z' }] }]
    })

    expect(map.playedAt).toEqual(['2026-01-01T10:00:00Z'])
  })

  it('counts only plays since the start of the period', () => {
    const plays = [
      { playedAt: '2026-12-10T20:00:00Z' },
      { playedAt: '2026-12-01T20:00:00Z' },
      { playedAt: '2026-11-01T20:00:00Z' }
    ]

    const [map] = toMaps(
      { maps: [{ ...officialMap, plays }] },
      { since: new Date('2026-12-01T00:00:00Z') }
    )

    expect(map.playedAt).toEqual([
      '2026-12-10T20:00:00Z',
      '2026-12-01T20:00:00Z'
    ])
  })

  it('returns no maps for an empty response', () => {
    expect(toMaps({ maps: [] })).toEqual([])
  })
})
