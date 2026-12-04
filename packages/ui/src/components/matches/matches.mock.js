// Mock of GET /api/v1/users/:id/matches, see #347
const OWNER_ACCOUNT_ID = 893610522

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const CT = 3
const T = 2

const timing = (endedAgo, minutes) => {
  const endedAt = Date.now() - endedAgo

  return {
    started_at: new Date(endedAt - minutes * MINUTE).toISOString(),
    ended_at: new Date(endedAt).toISOString()
  }
}

const player = (
  name,
  team,
  [kills, deaths, assists, dmg, hsp, mvp],
  { accountid = 0, avatar_url = null, profile_url = null } = {}
) => ({
  accountid,
  name,
  avatar_url,
  profile_url,
  team,
  kills,
  deaths,
  assists,
  dmg,
  hsp,
  mvp
})

// SteamID64 = 76561197960265728 + account id
const steamProfileUrl = accountid =>
  `https://steamcommunity.com/profiles/${76561197960265728n + BigInt(accountid)}`

const owner = (team, stats) =>
  player('pagoor00', team, stats, {
    accountid: OWNER_ACCOUNT_ID,
    profile_url: steamProfileUrl(OWNER_ACCOUNT_ID)
  })

const human = (name, team, stats, accountid) =>
  player(name, team, stats, {
    accountid,
    profile_url: steamProfileUrl(accountid)
  })

const toPlayers = list =>
  Object.fromEntries(list.map((item, index) => [`player_${index + 1}`, item]))

export const winWithBots = {
  id: 'mt_01',
  name: 'round_stats',
  round_number: 6,
  score_t: 2,
  score_ct: 3,
  map: { id: 'de_dust2', name: 'Dust II', url: null, image_url: null },
  server: { name: 'Counter-Strike 2', address: 'gachi.gg' },
  ...timing(1 * HOUR, 14),
  players: toPlayers([
    owner(CT, [15, 2, 0, 1348.0, 33.33, 2]),
    player('BOT Rock', CT, [3, 4, 1, 412.5, 0, 1]),
    player('BOT Frank', CT, [2, 5, 2, 301.0, 50, 0]),
    player('BOT Brian', CT, [1, 5, 0, 188.2, 100, 0]),
    player('BOT Kevin', CT, [0, 6, 1, 96.0, 0, 0]),
    player('BOT Vladimir', T, [6, 4, 1, 702.4, 16.67, 1]),
    player('BOT Wolf', T, [5, 5, 0, 588.0, 40, 1]),
    player('BOT Ringo', T, [4, 5, 2, 501.3, 25, 0]),
    player('BOT Dragomir', T, [3, 5, 1, 344.9, 0, 0]),
    player('BOT Zach', T, [2, 4, 0, 230.0, 50, 0]),
    player('BOT Garrett', T, [1, 5, 1, 120.0, 0, 0])
  ])
}

export const lossOnWorkshopMap = {
  id: 'mt_02',
  name: 'round_stats',
  round_number: 22,
  score_t: 9,
  score_ct: 13,
  map: {
    id: '3070284539',
    name: 'Gachi Arena',
    url: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3070284539',
    image_url: null
  },
  server: { name: 'Counter-Strike 2', address: '185.25.182.77:27015' },
  ...timing(5 * HOUR, 38),
  players: toPlayers([
    owner(T, [18, 17, 4, 2210.7, 44.44, 3]),
    human('kofu', T, [21, 15, 3, 2402.1, 52.38, 4], 102938),
    human('nyx', T, [14, 16, 6, 1688.0, 35.71, 2], 384756),
    human('ash', T, [9, 18, 5, 1102.4, 22.22, 1], 564738),
    human('mirage', T, [7, 19, 3, 905.0, 28.57, 0], 918273),
    human('zephyr', CT, [24, 14, 2, 2780.3, 58.33, 5], 112233),
    human('blink', CT, [19, 15, 7, 2190.8, 42.11, 3], 223344),
    human('dusty', CT, [16, 16, 4, 1820.2, 31.25, 2], 334455),
    human('kite', CT, [12, 17, 8, 1505.5, 25, 2], 445566),
    human('rook', CT, [8, 18, 6, 990.0, 37.5, 1], 556677)
  ])
}

export const draw = {
  id: 'mt_03',
  name: 'round_stats',
  round_number: 24,
  score_t: 12,
  score_ct: 12,
  map: { id: 'de_mirage', name: 'Mirage', url: null, image_url: null },
  server: { name: 'Counter-Strike 2', address: '10.0.0.12:27015' },
  ...timing(DAY + 2 * HOUR, 46),
  players: toPlayers([
    owner(CT, [20, 18, 5, 2398.0, 45, 4]),
    human('kofu', CT, [17, 19, 3, 2044.6, 41.18, 3], 102938),
    human('nyx', CT, [13, 18, 9, 1760.1, 30.77, 2], 384756),
    human('zephyr', T, [22, 17, 4, 2610.4, 54.55, 5], 112233),
    human('blink', T, [16, 18, 6, 1940.0, 37.5, 3], 223344),
    human('rook', T, [11, 20, 7, 1388.8, 27.27, 2], 556677)
  ])
}

export const winOnAimMap = {
  id: 'mt_04',
  name: 'round_stats',
  round_number: 16,
  score_t: 16,
  score_ct: 4,
  map: {
    id: '3121217565',
    name: 'aim_redline',
    url: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3121217565',
    image_url: null
  },
  server: { name: 'Counter-Strike 2', address: 'aim.gachi.gg' },
  ...timing(3 * DAY, 9),
  players: toPlayers([
    owner(T, [31, 9, 2, 3104.0, 61.29, 9]),
    human('kite', T, [12, 14, 5, 1290.2, 33.33, 5], 445566),
    human('dusty', CT, [16, 22, 3, 1720.0, 37.5, 3], 334455),
    human('mirage', CT, [7, 21, 4, 812.5, 14.29, 1], 918273)
  ])
}

export const matchesPage = {
  account_id: OWNER_ACCOUNT_ID,
  items: [winWithBots, lossOnWorkshopMap, draw, winOnAimMap],
  next_cursor: null
}
