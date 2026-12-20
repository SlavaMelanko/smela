import { sql } from 'drizzle-orm'

import type { UpsertWorkshopMapInput } from './types'

import { db } from '../../clients'
import { workshopMapsTable } from '../../schema'

// Inserts new maps and overwrites synced ones, so parallel refreshes of the
// same map are harmless
export const upsertWorkshopMaps = async (maps: UpsertWorkshopMapInput[]) => {
  if (maps.length === 0) {
    return
  }

  await db
    .insert(workshopMapsTable)
    .values(maps)
    .onConflictDoUpdate({
      target: workshopMapsTable.workshopId,
      set: {
        title: sql`excluded.title`,
        imageUrls: sql`excluded.image_urls`,
        rating: sql`excluded.rating`,
        syncedAt: sql`now()`
      }
    })
}
