import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { AppError, ErrorCode } from '@/errors'
import { requireTeamAccess, validateBody, validateParams } from '@/middleware'
import { HttpStatus } from '@/net/http'
import { isAdmin, Permission } from '@/types'
import {
  cancelMemberInvite,
  getTeamMember,
  getTeamMemberSteam,
  removeTeamMember,
  resendMemberInvite,
  updateTeamMember
} from '@/use-cases/user'

import { teamMemberPermissionsRoute } from './permissions'
import { memberIdParamsSchema, updateTeamMemberBodySchema } from './schema'

export const teamsMemberByIdRoute = new Hono<AppContext>()

teamsMemberByIdRoute.route('/permissions', teamMemberPermissionsRoute)

teamsMemberByIdRoute.get(
  '/',
  validateParams(memberIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const targetMember = c.get('targetMember')!
    const { role } = c.get('user')

    return c.json(getTeamMember(targetMember, role), HttpStatus.OK)
  }
)

// Read-only: connecting, syncing and disconnecting stay on /me/steam
teamsMemberByIdRoute.get(
  '/steam',
  validateParams(memberIdParamsSchema),
  requireTeamAccess(Permission.ViewTeams),
  async c => {
    const targetMember = c.get('targetMember')!
    const { role } = c.get('user')

    return c.json(await getTeamMemberSteam(targetMember, role), HttpStatus.OK)
  }
)

teamsMemberByIdRoute.patch(
  '/',
  validateParams(memberIdParamsSchema),
  validateBody(updateTeamMemberBodySchema),
  requireTeamAccess(Permission.ManageTeams, { allowSelf: true }),
  async c => {
    const { teamId, memberId } = c.req.valid('param')
    const body = c.req.valid('json')
    const { id: currentUserId, role } = c.get('user')

    const isSelf = currentUserId === memberId
    const canManage =
      c.get('teamPermissions')?.includes(Permission.ManageTeams) ?? false

    // Prevent self-updating users from changing membership fields (e.g. position)
    if (isSelf && !canManage && body.membership) {
      throw new AppError(ErrorCode.Forbidden)
    }

    // Member fields live on the global user row, so team managers must not touch them
    const hasMemberChanges = Object.keys(body.member ?? {}).length > 0
    if (hasMemberChanges && !isSelf && !isAdmin(role)) {
      throw new AppError(ErrorCode.Forbidden)
    }

    const result = await updateTeamMember(teamId, memberId, body, role)

    return c.json(result, HttpStatus.OK)
  }
)

teamsMemberByIdRoute.delete(
  '/',
  validateParams(memberIdParamsSchema),
  // Removing yourself means leaving the team, which any active member can do
  requireTeamAccess(Permission.ManageTeams, { allowSelf: true }),
  async c => {
    const team = c.get('team')!
    const targetMember = c.get('targetMember')!
    const { role } = c.get('user')

    const result = await removeTeamMember(team, targetMember, role)

    return c.json(result, HttpStatus.OK)
  }
)

teamsMemberByIdRoute.post(
  '/resend-invite',
  validateParams(memberIdParamsSchema),
  requireTeamAccess(Permission.ManageTeams),
  async c => {
    const team = c.get('team')!
    const targetMember = c.get('targetMember')!
    const { id: inviterId } = c.get('user')

    const result = await resendMemberInvite(team, targetMember, inviterId)

    return c.json(result, HttpStatus.OK)
  }
)

teamsMemberByIdRoute.post(
  '/cancel-invite',
  validateParams(memberIdParamsSchema),
  requireTeamAccess(Permission.ManageTeams),
  async c => {
    const { teamId } = c.req.valid('param')
    const targetMember = c.get('targetMember')!

    const result = await cancelMemberInvite(teamId, targetMember)

    return c.json(result, HttpStatus.OK)
  }
)
