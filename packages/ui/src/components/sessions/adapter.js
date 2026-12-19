import { toMap } from '../matches'

// Session matches carry no players, so no side is the viewer's and the score
// shows CT first
// Before: { sessions: [{ id: 's1', date: '2026-12-12', matches: [{ id: 'm1', mapName: 'de_dust2', ctScore: 13, tScore: 9 }], links: [] }] }
// After: [{ id: 's1', date: '2026-12-12', matches: [{ id: 'm1', map: { id: 'de_dust2', name: 'Dust2' }, score: { ct: 13, t: 9 }, teams: [] }], links: [] }]
export const toSessions = (response, { workshopMaps = {} } = {}) =>
  response.sessions.map(({ id, date, matches, links }) => ({
    id,
    date,
    links,
    matches: matches.map(match => ({
      id: match.id,
      map: toMap(match, workshopMaps),
      score: { ct: match.ctScore, t: match.tScore },
      startedAt: match.startedAt,
      endedAt: match.endedAt,
      teams: []
    }))
  }))
