import { z } from 'zod'

import { rules } from '@/routes/rules'

export const teamIdParamsSchema = z.object({
  teamId: rules.team.id
})

export const sessionIdParamsSchema = z.object({
  teamId: rules.team.id,
  sessionId: rules.session.id
})

export const sessionLinkParamsSchema = z.object({
  teamId: rules.team.id,
  sessionId: rules.session.id,
  linkId: rules.session.linkId
})

export const createSessionLinkBodySchema = z
  .object({
    title: rules.session.linkTitle,
    url: rules.session.linkUrl
  })
  .strict()
