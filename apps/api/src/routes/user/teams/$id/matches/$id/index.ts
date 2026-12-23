import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { requireTeamAccess, validateParams } from '@/middleware'
import { HttpStatus } from '@/net/http'
import { Permission } from '@/types'
import { getStandardTeamMatch } from '@/use-cases/user'

import { matchIdParamsSchema } from './schema'

export const teamsMatchByIdRoute = new Hono<AppContext>()

teamsMatchByIdRoute.get(
  '/',
  validateParams(matchIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId, matchId } = c.req.valid('param')

    const result = await getStandardTeamMatch(teamId, matchId)

    return c.json(result, HttpStatus.OK)
  }
)
