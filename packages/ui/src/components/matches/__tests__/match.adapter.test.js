import { Side } from '../match'
import { toMatch, toMatches } from '../match.adapter'
import { lossOnWorkshopMap, matchesPage, winWithBots } from '../matches.mock'

const OWNER = matchesPage.account_id

describe('toMatch', () => {
  it('maps map, server, score and timing', () => {
    const match = toMatch(lossOnWorkshopMap, OWNER)

    expect(match).toMatchObject({
      id: 'mt_02',
      map: {
        id: '3070284539',
        name: 'Gachi Arena',
        url: lossOnWorkshopMap.map.url,
        imageUrl: null
      },
      server: { name: 'Counter-Strike 2', address: '185.25.182.77:27015' },
      score: { ct: 13, t: 9 },
      startedAt: lossOnWorkshopMap.started_at,
      endedAt: lossOnWorkshopMap.ended_at
    })
  })

  it('puts CT first and maps team numbers to sides', () => {
    const [ct, t] = toMatch(winWithBots, OWNER).teams

    expect(ct).toMatchObject({ side: Side.CT, score: 3 })
    expect(t).toMatchObject({ side: Side.T, score: 2 })
    expect(ct.players.every(player => player.side === Side.CT)).toBe(true)
    expect(t.players.every(player => player.side === Side.T)).toBe(true)
  })

  it('sorts players by damage, high to low', () => {
    const { teams } = toMatch(lossOnWorkshopMap, OWNER)

    for (const { players } of teams) {
      const damage = players.map(player => player.damage)

      expect(damage).toEqual(damage.toSorted((a, b) => b - a))
    }
  })

  it('rounds damage and headshot percent', () => {
    const [ct] = toMatch(winWithBots, OWNER).teams

    expect(ct.players[0]).toMatchObject({
      name: 'pagoor00',
      kills: 15,
      deaths: 2,
      assists: 0,
      damage: 1348,
      headshotPercent: 33,
      mvp: 2
    })
  })

  it('marks only the owner, never a bot', () => {
    const players = toMatch(winWithBots, OWNER).teams.flatMap(
      team => team.players
    )

    expect(players.filter(player => player.isOwner)).toHaveLength(1)
    expect(toMatch(winWithBots, 0).teams[0].players[1].isOwner).toBe(false)
  })

  it('marks nobody without an owner account id', () => {
    const players = toMatch(winWithBots).teams.flatMap(team => team.players)

    expect(players.some(player => player.isOwner)).toBe(false)
  })
})

describe('toMatches', () => {
  it('maps every item with the page owner', () => {
    const matches = toMatches(matchesPage)

    expect(matches).toHaveLength(matchesPage.items.length)
    expect(
      matches.every(match =>
        match.teams.some(team => team.players.some(p => p.isOwner))
      )
    ).toBe(true)
  })
})
