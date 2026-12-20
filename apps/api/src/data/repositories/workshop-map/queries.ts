import { and, eq, isNotNull, isNull, lt, or } from 'drizzle-orm'

import { db } from '../../clients'
import { matchesTable, matchTeamsTable, workshopMapsTable } from '../../schema'

// Workshop ids of the team's matches that were never synced, or were synced
// before the given time
export const findStaleTeamWorkshopIds = async (
  teamId: string,
  syncedBefore: Date
): Promise<string[]> => {
  const rows = await db
    .selectDistinct({ workshopId: matchesTable.workshopId })
    .from(matchTeamsTable)
    .innerJoin(matchesTable, eq(matchesTable.id, matchTeamsTable.matchId))
    .leftJoin(
      workshopMapsTable,
      eq(workshopMapsTable.workshopId, matchesTable.workshopId)
    )
    .where(
      and(
        eq(matchTeamsTable.teamId, teamId),
        isNotNull(matchesTable.workshopId),
        or(
          isNull(workshopMapsTable.workshopId),
          lt(workshopMapsTable.syncedAt, syncedBefore)
        )
      )
    )

  return rows.flatMap(({ workshopId }) =>
    workshopId ? [String(workshopId)] : []
  )
}
