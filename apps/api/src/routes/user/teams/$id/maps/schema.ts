import { MapPeriod, MapSort } from '@smela/contracts'
import { z } from 'zod'

import { rules } from '@/routes/rules'

// The defaults return every map and play in the order of the last play
export const mapsQuerySchema = z.object({
  search: rules.map.search.optional(),
  period: rules.map.period.default(MapPeriod.All),
  sort: rules.map.sort.default(MapSort.Recent)
})
