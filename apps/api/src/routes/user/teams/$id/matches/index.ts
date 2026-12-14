import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { requireTeamAccess, validateParams } from '@/middleware'
import { HttpStatus } from '@/net/http'
import { Permission } from '@/types'
import { getStandardTeamMatches } from '@/use-cases/user'

import { teamIdParamsSchema } from './schema'

export const teamsMatchesRoute = new Hono<AppContext>()

teamsMatchesRoute.get(
  '/',
  validateParams(teamIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await getStandardTeamMatches(teamId)

    return c.json(result, HttpStatus.OK)
  }
)
