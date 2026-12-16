import { and, desc, eq, inArray, isNotNull } from 'drizzle-orm'

import type { StandardMatch, StandardMatchPlayer } from './types'

import { db } from '../../clients'
import { matchesTable, matchPlayersTable, matchTeamsTable } from '../../schema'

// Newest first. Two queries instead of one join, so match columns are not repeated per player
export const findStandardTeamMatches = async (
  teamId: string
): Promise<StandardMatch[]> => {
  const matches = await db
    .select({
      id: matchesTable.id,
      mapName: matchesTable.mapName,
      workshopId: matchesTable.workshopId,
      mode: matchesTable.mode,
      ctScore: matchesTable.ctScore,
      tScore: matchesTable.tScore,
      startedAt: matchesTable.startedAt,
      endedAt: matchesTable.endedAt
    })
    .from(matchTeamsTable)
    .innerJoin(matchesTable, eq(matchesTable.id, matchTeamsTable.matchId))
    .where(eq(matchTeamsTable.teamId, teamId))
    .orderBy(desc(matchesTable.endedAt), desc(matchesTable.id))

  if (matches.length === 0) {
    return []
  }

  const players = await db
    .select({
      matchId: matchPlayersTable.matchId,
      steamId: matchPlayersTable.steamId,
      nickname: matchPlayersTable.nickname,
      side: matchPlayersTable.side,
      kills: matchPlayersTable.kills,
      deaths: matchPlayersTable.deaths,
      assists: matchPlayersTable.assists,
      damage: matchPlayersTable.damage,
      headshotKills: matchPlayersTable.headshotKills,
      mvps: matchPlayersTable.mvps
    })
    .from(matchPlayersTable)
    .where(
      inArray(
        matchPlayersTable.matchId,
        matches.map(match => match.id)
      )
    )
    .orderBy(matchPlayersTable.gameUserId)

  const playersByMatch = new Map<string, StandardMatchPlayer[]>()

  for (const { matchId, ...player } of players) {
    const matchPlayers = playersByMatch.get(matchId) ?? []

    matchPlayers.push(player)
    playersByMatch.set(matchId, matchPlayers)
  }

  return matches.map(match => ({
    ...match,
    players: playersByMatch.get(match.id) ?? []
  }))
}

// Bots have no Steam id, so they are left out
export const findTeamMatchSteamIds = async (
  teamId: string
): Promise<string[]> => {
  const rows = await db
    .selectDistinct({ steamId: matchPlayersTable.steamId })
    .from(matchTeamsTable)
    .innerJoin(
      matchPlayersTable,
      eq(matchPlayersTable.matchId, matchTeamsTable.matchId)
    )
    .where(
      and(
        eq(matchTeamsTable.teamId, teamId),
        isNotNull(matchPlayersTable.steamId)
      )
    )

  return rows.flatMap(({ steamId }) => (steamId ? [steamId] : []))
}

// Official maps have no workshop id, so they are left out
export const findTeamMatchWorkshopIds = async (
  teamId: string
): Promise<string[]> => {
  const rows = await db
    .selectDistinct({ workshopId: matchesTable.workshopId })
    .from(matchTeamsTable)
    .innerJoin(matchesTable, eq(matchesTable.id, matchTeamsTable.matchId))
    .where(
      and(
        eq(matchTeamsTable.teamId, teamId),
        isNotNull(matchesTable.workshopId)
      )
    )

  return rows.flatMap(({ workshopId }) =>
    workshopId ? [String(workshopId)] : []
  )
}
