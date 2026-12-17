import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { requireTeamAccess, validateParams } from '@/middleware'
import { HttpStatus } from '@/net/http'
import { Permission } from '@/types'
import { getTeamMaps, getTeamWorkshopMaps } from '@/use-cases/user'

import { teamIdParamsSchema } from '../schema'

export const teamsMapsRoute = new Hono<AppContext>()

teamsMapsRoute.get(
  '/',
  validateParams(teamIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await getTeamMaps(teamId)

    return c.json(result, HttpStatus.OK)
  }
)

// Follow-up to the maps list: calls Steam, so it can fail without breaking the list
teamsMapsRoute.get(
  '/steam',
  validateParams(teamIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await getTeamWorkshopMaps(teamId)

    return c.json(result, HttpStatus.OK)
  }
)
