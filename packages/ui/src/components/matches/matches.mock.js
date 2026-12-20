// Mock of the team match feed (matches of the selected team), see #358
const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// Same values as match_players.side
const CT = 3
const T = 2

// SteamID64 = 76561197960265728 + account id. A string, the number is too big for JS
const toSteamId = accountId => String(76561197960265728n + BigInt(accountId))

export const OWNER_STEAM_ID = toSteamId(893610522)

const timing = (endedAgo, minutes) => {
  const endedAt = Date.now() - endedAgo

  return {
    startedAt: new Date(endedAt - minutes * MINUTE).toISOString(),
    endedAt: new Date(endedAt).toISOString()
  }
}

// Bots have no Steam id
const player = (
  nickname,
  side,
  [kills, deaths, assists, damage, headshotKills, mvps],
  steamId = null
) => ({
  steamId,
  nickname,
  side,
  kills,
  deaths,
  assists,
  damage,
  headshotKills,
  mvps
})

const owner = (side, stats) => player('pagoor00', side, stats, OWNER_STEAM_ID)

const human = (nickname, side, stats, accountId) =>
  player(nickname, side, stats, toSteamId(accountId))

export const winWithBots = {
  id: '01a26fb0-0000-7000-8000-000000000001',
  mapName: 'de_dust2',
  workshopId: null,
  workshopMap: null,
  mode: 'casual',
  ctScore: 3,
  tScore: 2,
  ...timing(1 * HOUR, 14),
  players: [
    owner(CT, [15, 2, 0, 1348, 5, 2]),
    player('BOT Rock', CT, [3, 4, 1, 413, 0, 1]),
    player('BOT Frank', CT, [2, 5, 2, 301, 1, 0]),
    player('BOT Brian', CT, [1, 5, 0, 188, 1, 0]),
    player('BOT Kevin', CT, [0, 6, 1, 96, 0, 0]),
    player('BOT Vladimir', T, [6, 4, 1, 702, 1, 1]),
    player('BOT Wolf', T, [5, 5, 0, 588, 2, 1]),
    player('BOT Ringo', T, [4, 5, 2, 501, 1, 0]),
    player('BOT Dragomir', T, [3, 5, 1, 345, 0, 0]),
    player('BOT Zach', T, [2, 4, 0, 230, 1, 0]),
    player('BOT Garrett', T, [1, 5, 1, 120, 0, 0])
  ]
}

export const lossOnWorkshopMap = {
  id: '01a26fb0-0000-7000-8000-000000000002',
  mapName: 'gachi_arena',
  workshopId: 3070284539,
  // Not synced with Steam yet, so the card falls back to the file name
  workshopMap: null,
  mode: 'competitive',
  ctScore: 13,
  tScore: 9,
  ...timing(5 * HOUR, 38),
  players: [
    owner(T, [18, 17, 4, 2211, 8, 3]),
    human('kofu', T, [21, 15, 3, 2402, 11, 4], 102938),
    human('nyx', T, [14, 16, 6, 1688, 5, 2], 384756),
    human('ash', T, [9, 18, 5, 1102, 2, 1], 564738),
    human('mirage', T, [7, 19, 3, 905, 2, 0], 918273),
    human('zephyr', CT, [24, 14, 2, 2780, 14, 5], 112233),
    human('blink', CT, [19, 15, 7, 2191, 8, 3], 223344),
    human('dusty', CT, [16, 16, 4, 1820, 5, 2], 334455),
    human('kite', CT, [12, 17, 8, 1506, 3, 2], 445566),
    human('rook', CT, [8, 18, 6, 990, 3, 1], 556677)
  ]
}

export const draw = {
  id: '01a26fb0-0000-7000-8000-000000000003',
  mapName: 'de_mirage',
  workshopId: null,
  workshopMap: null,
  mode: 'competitive',
  ctScore: 12,
  tScore: 12,
  ...timing(DAY + 2 * HOUR, 46),
  players: [
    owner(CT, [20, 18, 5, 2398, 9, 4]),
    human('kofu', CT, [17, 19, 3, 2045, 7, 3], 102938),
    human('nyx', CT, [13, 18, 9, 1760, 4, 2], 384756),
    human('zephyr', T, [22, 17, 4, 2610, 12, 5], 112233),
    human('blink', T, [16, 18, 6, 1940, 6, 3], 223344),
    human('rook', T, [11, 20, 7, 1389, 3, 2], 556677)
  ]
}

export const winOnAimMap = {
  id: '01a26fb0-0000-7000-8000-000000000004',
  mapName: 'aim_redline',
  workshopId: 3121217565,
  workshopMap: {
    title: 'Thera',
    imageUrls: [
      'https://images.steamusercontent.com/ugc/2461861298276034226/759A5D8D908293A1FF42A7DDEBC9CADBC2DCCB45/'
    ],
    rating: 5
  },
  mode: 'casual',
  ctScore: 4,
  tScore: 16,
  ...timing(3 * DAY, 9),
  players: [
    owner(T, [31, 9, 2, 3104, 19, 9]),
    human('kite', T, [12, 14, 5, 1290, 4, 5], 445566),
    human('dusty', CT, [16, 22, 3, 1720, 6, 3], 334455),
    human('mirage', CT, [7, 21, 4, 813, 1, 1], 918273)
  ]
}

export const matchesFeed = {
  matches: [winWithBots, lossOnWorkshopMap, draw, winOnAimMap],
  stale: false
}
