import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { requireTeamAccess, validateParams } from '@/middleware'
import { HttpStatus } from '@/net/http'
import { Permission } from '@/types'
import {
  getStandardTeamMatches,
  getTeamMatchAvatars,
  getTeamMatchMapImages
} from '@/use-cases/user'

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

// Follow-up to the feed: calls Steam, so it can fail without breaking the matches
teamsMatchesRoute.get(
  '/avatars',
  validateParams(teamIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await getTeamMatchAvatars(teamId)

    return c.json(result, HttpStatus.OK)
  }
)

// Follow-up to the feed: calls Steam, so it can fail without breaking the matches
teamsMatchesRoute.get(
  '/map-images',
  validateParams(teamIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const { teamId } = c.req.valid('param')

    const result = await getTeamMatchMapImages(teamId)

    return c.json(result, HttpStatus.OK)
  }
)
