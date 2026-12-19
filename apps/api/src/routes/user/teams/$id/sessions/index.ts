import { Hono } from 'hono'

import type { AppContext } from '@/context'

import {
  requireAdminRole,
  requireTeamAccess,
  validateBody,
  validateParams
} from '@/middleware'
import { HttpStatus } from '@/net/http'
import { Permission } from '@/types'
import {
  addSessionLink,
  createTeamSessionsFromMatches,
  getTeamSessions,
  removeSessionLink
} from '@/use-cases/user'

import {
  createSessionLinkBodySchema,
  sessionIdParamsSchema,
  sessionLinkParamsSchema,
  teamIdParamsSchema
} from './schema'

export const teamsSessionsRoute = new Hono<AppContext>()

teamsSessionsRoute.get(
  '/',
  validateParams(teamIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await getTeamSessions(teamId)

    return c.json(result, HttpStatus.OK)
  }
)

// Sessions are created on match import. This covers matches imported before that
teamsSessionsRoute.post(
  '/from-matches',
  validateParams(teamIdParamsSchema),
  requireAdminRole,
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await createTeamSessionsFromMatches(teamId)

    return c.json(result, HttpStatus.OK)
  }
)

teamsSessionsRoute.post(
  '/:sessionId/links',
  validateParams(sessionIdParamsSchema),
  validateBody(createSessionLinkBodySchema),
  requireAdminRole,
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId, sessionId } = c.req.valid('param')
    const { id: userId } = c.get('user')
    const body = c.req.valid('json')

    const result = await addSessionLink(teamId, sessionId, userId, body)

    return c.json(result, HttpStatus.CREATED)
  }
)

teamsSessionsRoute.delete(
  '/:sessionId/links/:linkId',
  validateParams(sessionLinkParamsSchema),
  requireAdminRole,
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId, sessionId, linkId } = c.req.valid('param')

    const result = await removeSessionLink(teamId, sessionId, linkId)

    return c.json(result, HttpStatus.OK)
  }
)
