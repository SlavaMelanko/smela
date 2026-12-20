import { upsertWorkshopMaps } from './mutations'
import { findStaleTeamWorkshopIds } from './queries'

export * from './types'

export const workshopMapRepo = {
  findStaleTeamIds: findStaleTeamWorkshopIds,
  upsert: upsertWorkshopMaps
}
