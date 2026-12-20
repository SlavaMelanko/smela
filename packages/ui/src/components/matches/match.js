const STEAM_WORKSHOP_URL =
  'https://steamcommunity.com/sharedfiles/filedetails/?id='

// Official maps are not on the workshop, so they have no page
export const toWorkshopUrl = workshopId =>
  workshopId ? `${STEAM_WORKSHOP_URL}${workshopId}` : null

export const Side = {
  CT: 'ct',
  T: 't'
}

export const MatchResult = {
  Win: 'win',
  Loss: 'loss',
  Draw: 'draw'
}

const opposite = side => (side === Side.CT ? Side.T : Side.CT)

export const getOwner = match =>
  match.teams.flatMap(team => team.players).find(player => player.isOwner)

// Owner's score first. Without an owner, CT comes first
export const getScore = match => {
  const side = getOwner(match)?.side ?? Side.CT

  return [match.score[side], match.score[opposite(side)]]
}

export const getResult = match => {
  if (!getOwner(match)) {
    return null
  }

  const [own, enemy] = getScore(match)

  if (own > enemy) {
    return MatchResult.Win
  }

  return own < enemy ? MatchResult.Loss : MatchResult.Draw
}

export const formatKda = ({ kills, deaths, assists }) =>
  `${kills}/${deaths}/${assists}`

// Workshop titles are free text, so only file-like names are reformatted
// 'de_dust2' -> 'Dust2', 'de_concrete_d' -> 'Concrete D', 'Nuke Sunset' -> 'Nuke Sunset'
export const toMapName = text => {
  if (!/^[a-z0-9_]+$/.test(text)) {
    return text
  }

  return text
    .replace(/^[a-z]{2,4}_/, '')
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

// 'Dust II' -> 'DUS', 'de_dust2' -> 'DUS'
export const mapAbbr = ({ id, name }) =>
  (name || id.replace(/^[a-z]+_/, ''))
    .replaceAll(/[^\p{L}\p{N}]/gu, '')
    .slice(0, 3)
    .toUpperCase()

export const durationMinutes = (startedAt, endedAt) => {
  if (!startedAt || !endedAt) {
    return null
  }

  return Math.round((new Date(endedAt) - new Date(startedAt)) / 60_000)
}

export const MatchCardView = {
  Minimal: 'minimal',
  Personal: 'personal',
  Team: 'team'
}
