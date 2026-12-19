import { sessionRepo } from '@/data'
import { AppError, ErrorCode } from '@/errors'

interface SessionLinkInput {
  title: string
  url: string
}

export const getTeamSessions = async (teamId: string) => {
  const [sessions, unassignedMatchCount] = await Promise.all([
    sessionRepo.findTeamSessions(teamId),
    sessionRepo.countUnassignedTeamMatches(teamId)
  ])

  return { sessions, unassignedMatchCount }
}

// Backward compatibility for matches imported before sessions existed
export const createTeamSessionsFromMatches = async (teamId: string) =>
  sessionRepo.assignTeamMatchesToSessions(teamId)

const requireTeamSession = async (teamId: string, sessionId: string) => {
  const session = await sessionRepo.findTeamSession(teamId, sessionId)

  if (!session) {
    throw new AppError(ErrorCode.NotFound, 'Session not found')
  }

  return session
}

export const addSessionLink = async (
  teamId: string,
  sessionId: string,
  userId: string,
  { title, url }: SessionLinkInput
) => {
  await requireTeamSession(teamId, sessionId)

  const link = await sessionRepo.createSessionLink({
    sessionId,
    title,
    url,
    createdBy: userId
  })

  return { link }
}

export const removeSessionLink = async (
  teamId: string,
  sessionId: string,
  linkId: string
) => {
  await requireTeamSession(teamId, sessionId)

  const isDeleted = await sessionRepo.deleteSessionLink(sessionId, linkId)

  if (!isDeleted) {
    throw new AppError(ErrorCode.NotFound, 'Link not found')
  }

  return { link: { id: linkId } }
}
