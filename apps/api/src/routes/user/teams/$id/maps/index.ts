import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { requireTeamAccess, validateParams, validateQuery } from '@/middleware'
import { HttpStatus } from '@/net/http'
import { Permission } from '@/types'
import {
  getLegacyMaps,
  getLegacyWorkshopMaps,
  getTeamMaps,
  getTeamWorkshopMaps,
  refreshLegacyWorkshopMaps,
  refreshTeamWorkshopMaps
} from '@/use-cases/user'

import { teamIdParamsSchema } from '../schema'
import { mapsQuerySchema } from './schema'

export const teamsMapsRoute = new Hono<AppContext>()

teamsMapsRoute.get(
  '/',
  validateParams(teamIdParamsSchema),
  validateQuery(mapsQuerySchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await getTeamMaps(teamId, c.req.valid('query'))

    return c.json(result, HttpStatus.OK)
  }
)

// Called when the maps list is stale. The server picks the maps to sync, so
// a client can't spend the Steam quota on other ids
teamsMapsRoute.post(
  '/refresh',
  validateParams(teamIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await refreshTeamWorkshopMaps(teamId)

    return c.json(result, HttpStatus.OK)
  }
)

// Plays from the old desktop app, kept apart from the match history
teamsMapsRoute.get(
  '/legacy',
  validateParams(teamIdParamsSchema),
  validateQuery(mapsQuerySchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const result = await getLegacyMaps(c.req.valid('query'))

    return c.json(result, HttpStatus.OK)
  }
)

teamsMapsRoute.post(
  '/legacy/refresh',
  validateParams(teamIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await refreshLegacyWorkshopMaps(teamId)

    return c.json(result, HttpStatus.OK)
  }
)

// Follow-up to the legacy maps, like the Steam one for the maps list
teamsMapsRoute.get(
  '/legacy/steam',
  validateParams(teamIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await getLegacyWorkshopMaps(teamId)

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
