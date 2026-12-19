import {
  assignTeamMatchesToSessions,
  createSessionLink,
  deleteSessionLink
} from './mutations'
import {
  countUnassignedTeamMatches,
  findTeamSession,
  findTeamSessions
} from './queries'

export * from './types'

export const sessionRepo = {
  assignTeamMatchesToSessions,
  countUnassignedTeamMatches,
  createSessionLink,
  deleteSessionLink,
  findTeamSession,
  findTeamSessions
}
