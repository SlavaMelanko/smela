import { and, eq, isNull, sql } from 'drizzle-orm'

import type { Database } from '../../clients'
import type { NewSessionLink, SessionAssignment, SessionLink } from './types'

import { db } from '../../clients'
import {
  matchesTable,
  matchTeamsTable,
  sessionLinksTable,
  sessionsTable
} from '../../schema'

// A session is the UTC day the match started
const matchDay = sql<string>`(${matchesTable.startedAt} at time zone 'UTC')::date`

const isUnassignedTeamMatch = (teamId: string) =>
  and(eq(matchTeamsTable.teamId, teamId), isNull(matchTeamsTable.sessionId))

/**
 * Puts every team match without a session into the session of its day,
 * creating the missing sessions. Safe to run again: assigned matches are skipped
 *
 * @param teamId - team whose matches are assigned
 * @param tx - optional transaction
 */
export const assignTeamMatchesToSessions = async (
  teamId: string,
  tx?: Database
): Promise<SessionAssignment> => {
  const run = async (tx: Database) => {
    const createdSessions = await tx
      .insert(sessionsTable)
      .select(
        tx
          .select({
            id: sql`uuidv7()`.as('id'),
            teamId: matchTeamsTable.teamId,
            date: matchDay.as('date'),
            createdAt: sql`now()`.as('created_at')
          })
          .from(matchTeamsTable)
          .innerJoin(matchesTable, eq(matchesTable.id, matchTeamsTable.matchId))
          .where(isUnassignedTeamMatch(teamId))
          .groupBy(matchTeamsTable.teamId, matchDay)
      )
      .onConflictDoNothing()
      .returning({ id: sessionsTable.id })

    // Raw SQL: the join to sessions needs the updated row, which a Drizzle
    // update ... from join cannot reference
    const assigned = await tx.execute(sql`
      update ${matchTeamsTable}
      set session_id = ${sessionsTable}.id
      from ${matchesTable}, ${sessionsTable}
      where ${matchesTable}.id = ${matchTeamsTable}.match_id
        and ${sessionsTable}.team_id = ${matchTeamsTable}.team_id
        and ${sessionsTable}.date = ${matchDay}
        and ${matchTeamsTable}.team_id = ${teamId}
        and ${matchTeamsTable}.session_id is null
    `)

    return {
      createdSessions: createdSessions.length,
      assignedMatches: assigned.rowCount ?? 0
    }
  }

  return tx ? run(tx) : db.transaction(run)
}

export const createSessionLink = async (
  link: NewSessionLink
): Promise<SessionLink> => {
  const [created] = await db.insert(sessionLinksTable).values(link).returning({
    id: sessionLinksTable.id,
    title: sessionLinksTable.title,
    url: sessionLinksTable.url,
    createdAt: sessionLinksTable.createdAt
  })

  return created
}

// Returns false when the link is not in the session
export const deleteSessionLink = async (
  sessionId: string,
  linkId: string
): Promise<boolean> => {
  const deleted = await db
    .delete(sessionLinksTable)
    .where(
      and(
        eq(sessionLinksTable.id, linkId),
        eq(sessionLinksTable.sessionId, sessionId)
      )
    )
    .returning({ id: sessionLinksTable.id })

  return deleted.length > 0
}
