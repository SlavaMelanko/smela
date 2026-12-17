import { matchesFeed } from '../../matches/matches.mock'
import { toMaps } from '../adapter'

describe('toMaps', () => {
  it('keeps one map per name in the order of the newest match', () => {
    const [newest, ...rest] = matchesFeed.matches
    const feed = { matches: [newest, ...rest, { ...newest, id: 'older' }] }

    expect(toMaps(feed).map(map => map.id)).toEqual([
      'de_dust2',
      'gachi_arena',
      'de_mirage',
      'aim_redline'
    ])
  })

  it('keeps a workshop remake apart from the official map of the same name', () => {
    const [official] = matchesFeed.matches
    const remake = { ...official, id: 'remake', workshopId: 1 }

    expect(toMaps({ matches: [official, remake] }).map(map => map.key)).toEqual(
      ['de_dust2', '1']
    )
  })

  it('adds workshop details by workshop id', () => {
    const arenaDetails = {
      title: 'Gachi Arena',
      imageUrl: 'https://images.example/arena.jpg',
      rating: 4
    }

    const arena = toMaps(matchesFeed, {
      workshopMaps: { 3070284539: arenaDetails }
    }).find(map => map.id === 'gachi_arena')

    expect(arena).toMatchObject({
      name: arenaDetails.title,
      imageUrl: arenaDetails.imageUrl,
      rating: arenaDetails.rating
    })
  })

  it('returns no maps for an empty feed', () => {
    expect(toMaps({ matches: [] })).toEqual([])
  })
})
