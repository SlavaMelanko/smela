import { upsertWorkshopMaps } from './mutations'
import { findWorkshopMapsByIds } from './queries'

export * from './types'

export const workshopMapRepo = {
  findByIds: findWorkshopMapsByIds,
  upsert: upsertWorkshopMaps
}
