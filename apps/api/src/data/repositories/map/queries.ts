import { and, desc, eq, isNotNull } from 'drizzle-orm'

import type { MapPlay } from './types'

import { db } from '../../clients'
import { matchesTable, matchTeamsTable } from '../../schema'

// Newest first
export const findTeamMapPlays = async (teamId: string): Promise<MapPlay[]> => {
  const plays = await db
    .select({
      name: matchesTable.mapName,
      workshopId: matchesTable.workshopId,
      matchId: matchesTable.id,
      playedAt: matchesTable.endedAt
    })
    .from(matchTeamsTable)
    .innerJoin(matchesTable, eq(matchesTable.id, matchTeamsTable.matchId))
    .where(eq(matchTeamsTable.teamId, teamId))
    .orderBy(desc(matchesTable.endedAt), desc(matchesTable.id))

  return plays.map(play => ({
    ...play,
    workshopId: play.workshopId ? String(play.workshopId) : null
  }))
}

// Official maps have no workshop id, so they are left out
export const findTeamWorkshopIds = async (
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
