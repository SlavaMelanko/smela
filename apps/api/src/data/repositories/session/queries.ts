import { and, asc, count, desc, eq, inArray, isNull } from 'drizzle-orm'

import type { Match } from '../match'
import type { Session, SessionLink } from './types'

import { db } from '../../clients'
import {
  matchesTable,
  matchTeamsTable,
  sessionLinksTable,
  sessionsTable
} from '../../schema'

const groupBySession = <T>(
  rows: ({ sessionId: string | null } & T)[]
): Map<string, T[]> => {
  const groups = new Map<string, T[]>()

  for (const { sessionId, ...item } of rows) {
    if (!sessionId) {
      continue
    }

    const group = groups.get(sessionId) ?? []

    group.push(item as T)
    groups.set(sessionId, group)
  }

  return groups
}

// Newest first. Matches and links come in separate queries, so session
// columns are not repeated per row
export const findTeamSessions = async (teamId: string): Promise<Session[]> => {
  const sessions = await db
    .select({ id: sessionsTable.id, date: sessionsTable.date })
    .from(sessionsTable)
    .where(eq(sessionsTable.teamId, teamId))
    .orderBy(desc(sessionsTable.date))

  if (sessions.length === 0) {
    return []
  }

  const sessionIds = sessions.map(session => session.id)

  const [matches, links] = await Promise.all([
    db
      .select({
        sessionId: matchTeamsTable.sessionId,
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
      .where(
        and(
          eq(matchTeamsTable.teamId, teamId),
          inArray(matchTeamsTable.sessionId, sessionIds)
        )
      )
      .orderBy(asc(matchesTable.startedAt)),
    db
      .select({
        sessionId: sessionLinksTable.sessionId,
        id: sessionLinksTable.id,
        title: sessionLinksTable.title,
        url: sessionLinksTable.url,
        createdAt: sessionLinksTable.createdAt
      })
      .from(sessionLinksTable)
      .where(inArray(sessionLinksTable.sessionId, sessionIds))
      .orderBy(asc(sessionLinksTable.createdAt))
  ])

  const matchesBySession = groupBySession<Match>(matches)
  const linksBySession = groupBySession<SessionLink>(links)

  return sessions.map(session => ({
    ...session,
    matches: matchesBySession.get(session.id) ?? [],
    links: linksBySession.get(session.id) ?? []
  }))
}

export const findTeamSession = async (teamId: string, sessionId: string) => {
  const [session] = await db
    .select({ id: sessionsTable.id, date: sessionsTable.date })
    .from(sessionsTable)
    .where(
      and(eq(sessionsTable.id, sessionId), eq(sessionsTable.teamId, teamId))
    )

  return session
}

// Team matches imported before sessions existed
export const countUnassignedTeamMatches = async (
  teamId: string
): Promise<number> => {
  const [result] = await db
    .select({ count: count() })
    .from(matchTeamsTable)
    .where(
      and(eq(matchTeamsTable.teamId, teamId), isNull(matchTeamsTable.sessionId))
    )

  return result?.count ?? 0
}
