import { inArray } from 'drizzle-orm'

import type { WorkshopMapRecord } from './types'

import { db } from '../../clients'
import { workshopMapsTable } from '../../schema'

// Maps never synced have no row, so the result can be shorter than the input
export const findWorkshopMapsByIds = async (
  workshopIds: string[]
): Promise<WorkshopMapRecord[]> => {
  if (workshopIds.length === 0) {
    return []
  }

  return db
    .select()
    .from(workshopMapsTable)
    .where(inArray(workshopMapsTable.workshopId, workshopIds.map(Number)))
}
