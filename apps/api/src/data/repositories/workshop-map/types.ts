import type { workshopMapsTable } from '../../schema'

export type WorkshopMapRecord = typeof workshopMapsTable.$inferSelect

// Input type for the refresh: syncedAt is set by the database
export type UpsertWorkshopMapInput = Omit<
  typeof workshopMapsTable.$inferInsert,
  'syncedAt'
>
