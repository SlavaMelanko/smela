import { z } from 'zod'

import { rules } from '@/routes/rules'

export const createTeamBodySchema = z
  .object({
    name: rules.team.name,
    website: rules.team.website.optional(),
    description: rules.team.description.optional()
  })
  .strict()
