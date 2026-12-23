import { z } from 'zod'

import { rules } from '@/routes/rules'

export const matchIdParamsSchema = z.object({
  teamId: rules.team.id,
  matchId: rules.match.id
})
