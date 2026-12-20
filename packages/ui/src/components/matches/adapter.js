import { Side, toMapName, toWorkshopUrl } from './match'

// Same values as match_players.side
const sideByNumber = { 2: Side.T, 3: Side.CT }

const STEAM_PROFILE_URL = 'https://steamcommunity.com/profiles/'

// Bots have no Steam id, so they never match the viewer
const isOwner = (steamId, viewerSteamId) =>
  Boolean(viewerSteamId) && steamId === viewerSteamId

const toHeadshotPercent = ({ headshotKills, kills }) =>
  kills ? Math.round((headshotKills * 100) / kills) : 0

const toPlayer = (raw, viewerSteamId, avatars) => ({
  steamId: raw.steamId,
  name: raw.nickname,
  avatarUrl: avatars[raw.steamId] ?? null,
  profileUrl: raw.steamId ? `${STEAM_PROFILE_URL}${raw.steamId}` : null,
  side: sideByNumber[raw.side],
  kills: raw.kills,
  deaths: raw.deaths,
  assists: raw.assists,
  damage: raw.damage,
  headshotPercent: toHeadshotPercent(raw),
  mvp: raw.mvps,
  isOwner: isOwner(raw.steamId, viewerSteamId)
})

const byDamageDesc = (a, b) => b.damage - a.damage

const toTeam = (side, score, players) => ({
  side,
  score,
  players: players.filter(player => player.side === side).toSorted(byDamageDesc)
})

// Official maps are not on the workshop, so their name comes from the map id
// The feed adds the cached Steam details, which are missing until the map is
// synced. The card shows only the cover, the first image
const toMap = ({ mapName, workshopId, workshopMap }) => ({
  id: mapName,
  name: toMapName(workshopMap?.title || mapName),
  url: toWorkshopUrl(workshopId),
  imageUrl: workshopMap?.imageUrls[0] ?? null,
  rating: workshopMap?.rating ?? null
})

// Before: { ctScore: 3, players: [{ steamId: '7656…', side: 3, damage: 1348, headshotKills: 5, kills: 15 }] }
// After: { score: { ct: 3 }, teams: [{ side: 'ct', score: 3, players: [{ steamId, side: 'ct', damage: 1348, headshotPercent: 33 }] }] }
// The viewer is the user's connected Steam id. Without it, nobody is the owner.
// Avatars (by Steam id) come from a separate request, so they may be missing
export const toMatch = (raw, viewerSteamId, { avatars = {} } = {}) => {
  const players = raw.players.map(player =>
    toPlayer(player, viewerSteamId, avatars)
  )

  return {
    id: raw.id,
    map: toMap(raw),
    score: { ct: raw.ctScore, t: raw.tScore },
    startedAt: raw.startedAt,
    endedAt: raw.endedAt,
    teams: [
      toTeam(Side.CT, raw.ctScore, players),
      toTeam(Side.T, raw.tScore, players)
    ]
  }
}

export const toMatches = (feed, viewerSteamId, extras) =>
  feed.matches.map(match => toMatch(match, viewerSteamId, extras))
