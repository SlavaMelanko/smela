import type { sessionLinksTable, sessionsTable } from '../../schema'
import type { Match } from '../match'

type SessionRecord = typeof sessionsTable.$inferSelect
type SessionLinkRecord = typeof sessionLinksTable.$inferSelect

export type SessionLink = Pick<
  SessionLinkRecord,
  'id' | 'title' | 'url' | 'createdAt'
>

export type NewSessionLink = Pick<
  SessionLinkRecord,
  'sessionId' | 'title' | 'url' | 'createdBy'
>

export interface Session extends Pick<SessionRecord, 'id' | 'date'> {
  matches: Match[]
  links: SessionLink[]
}

export interface SessionAssignment {
  createdSessions: number
  assignedMatches: number
}
