import { z } from 'zod'

import { rules } from '@/routes/rules'

export const teamIdParamsSchema = z.object({
  teamId: rules.team.id
})

export const matchesQuerySchema = z.object({
  search: rules.map.search.optional()
})
