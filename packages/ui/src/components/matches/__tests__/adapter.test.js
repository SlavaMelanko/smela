import { toMatch, toMatches } from '../adapter'
import { Side } from '../match'
import {
  lossOnWorkshopMap,
  matchesFeed,
  OWNER_STEAM_ID,
  winWithBots
} from '../matches.mock'

describe('toMatch', () => {
  it('maps map, score and timing', () => {
    const match = toMatch(lossOnWorkshopMap, OWNER_STEAM_ID)

    expect(match).toMatchObject({
      id: lossOnWorkshopMap.id,
      map: {
        id: 'gachi_arena',
        name: 'Gachi Arena',
        url: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3070284539',
        imageUrl: null,
        rating: null
      },
      score: { ct: 13, t: 9 },
      startedAt: lossOnWorkshopMap.startedAt,
      endedAt: lossOnWorkshopMap.endedAt
    })
  })

  it('has no map link for an official map', () => {
    expect(toMatch(winWithBots, OWNER_STEAM_ID).map.url).toBeNull()
  })

  it('takes the title, image, and rating by workshop id', () => {
    const workshopMaps = {
      3070284539: {
        title: 'Gachi Arena',
        imageUrl: 'https://images.steamusercontent.com/1/',
        rating: 4
      }
    }

    expect(
      toMatch(lossOnWorkshopMap, OWNER_STEAM_ID, { workshopMaps }).map
    ).toMatchObject({
      name: 'Gachi Arena',
      imageUrl: 'https://images.steamusercontent.com/1/',
      rating: 4
    })

    expect(
      toMatch(winWithBots, OWNER_STEAM_ID, { workshopMaps }).map
    ).toMatchObject({ name: 'Dust2', imageUrl: null, rating: null })
  })

  it('puts CT first and maps side numbers to sides', () => {
    const [ct, t] = toMatch(winWithBots, OWNER_STEAM_ID).teams

    expect(ct).toMatchObject({ side: Side.CT, score: 3 })
    expect(t).toMatchObject({ side: Side.T, score: 2 })
    expect(ct.players.every(player => player.side === Side.CT)).toBe(true)
    expect(t.players.every(player => player.side === Side.T)).toBe(true)
  })

  it('sorts players by damage, high to low', () => {
    const { teams } = toMatch(lossOnWorkshopMap, OWNER_STEAM_ID)

    for (const { players } of teams) {
      const damage = players.map(player => player.damage)

      expect(damage).toEqual(damage.toSorted((a, b) => b - a))
    }
  })

  it('calculates headshot percent from headshot kills', () => {
    const [ct] = toMatch(winWithBots, OWNER_STEAM_ID).teams

    expect(ct.players[0]).toMatchObject({
      name: 'pagoor00',
      kills: 15,
      deaths: 2,
      assists: 0,
      damage: 1348,
      headshotPercent: 33,
      mvp: 2,
      profileUrl: `https://steamcommunity.com/profiles/${OWNER_STEAM_ID}`
    })
  })

  it('gives 0% headshots to a player with no kills', () => {
    const players = toMatch(winWithBots, OWNER_STEAM_ID).teams.flatMap(
      team => team.players
    )

    expect(players.find(player => player.kills === 0).headshotPercent).toBe(0)
  })

  it('marks only the viewer, never a bot', () => {
    const players = toMatch(winWithBots, OWNER_STEAM_ID).teams.flatMap(
      team => team.players
    )

    expect(players.filter(player => player.isOwner)).toHaveLength(1)
    expect(
      players.find(player => player.steamId === null).profileUrl
    ).toBeNull()
  })

  it('takes avatars by Steam id and leaves the rest without one', () => {
    const players = toMatch(winWithBots, OWNER_STEAM_ID, {
      avatars: {
        [OWNER_STEAM_ID]: 'https://avatars.steamstatic.com/abc_medium.jpg'
      }
    }).teams.flatMap(team => team.players)

    expect(
      players.find(player => player.steamId === OWNER_STEAM_ID).avatarUrl
    ).toBe('https://avatars.steamstatic.com/abc_medium.jpg')

    expect(players.find(player => player.steamId === null).avatarUrl).toBeNull()
  })

  it('marks nobody without a viewer Steam id', () => {
    const players = toMatch(winWithBots).teams.flatMap(team => team.players)

    expect(players.some(player => player.isOwner)).toBe(false)
  })
})

describe('toMatches', () => {
  it('maps every item for the viewer', () => {
    const matches = toMatches(matchesFeed, OWNER_STEAM_ID)

    expect(matches).toHaveLength(matchesFeed.matches.length)
    expect(
      matches.every(match =>
        match.teams.some(team => team.players.some(p => p.isOwner))
      )
    ).toBe(true)
  })
})
