import { Side } from './match'

// Source engine team numbers
const sideByTeam = { 2: Side.T, 3: Side.CT }

// Bots have accountid 0
const isOwner = (accountId, ownerAccountId) =>
  ownerAccountId != null && accountId !== 0 && accountId === ownerAccountId

const toPlayer = (raw, ownerAccountId) => ({
  accountId: raw.accountid,
  name: raw.name,
  avatarUrl: raw.avatar_url,
  profileUrl: raw.profile_url,
  side: sideByTeam[raw.team],
  kills: raw.kills,
  deaths: raw.deaths,
  assists: raw.assists,
  damage: Math.round(raw.dmg),
  headshotPercent: Math.round(raw.hsp),
  mvp: raw.mvp,
  isOwner: isOwner(raw.accountid, ownerAccountId)
})

const byDamageDesc = (a, b) => b.damage - a.damage

const toTeam = (side, score, players) => ({
  side,
  score,
  players: players.filter(player => player.side === side).toSorted(byDamageDesc)
})

// Before: { score_ct: 3, players: { player_2: { accountid, team: 3, dmg: 1348.0 } } }
// After: { score: { ct: 3 }, teams: [{ side: 'ct', score: 3, players: [{ accountId, side: 'ct', damage: 1348 }] }] }
export const toMatch = (raw, ownerAccountId) => {
  const players = Object.values(raw.players).map(player =>
    toPlayer(player, ownerAccountId)
  )

  return {
    id: raw.id,
    map: {
      id: raw.map.id,
      name: raw.map.name,
      url: raw.map.url,
      imageUrl: raw.map.image_url
    },
    server: {
      name: raw.server.name,
      address: raw.server.address
    },
    score: { ct: raw.score_ct, t: raw.score_t },
    startedAt: raw.started_at,
    endedAt: raw.ended_at,
    teams: [
      toTeam(Side.CT, raw.score_ct, players),
      toTeam(Side.T, raw.score_t, players)
    ]
  }
}

export const toMatches = page =>
  page.items.map(item => toMatch(item, page.account_id))
