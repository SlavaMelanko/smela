import type { WorkshopMapRecord } from '@/data'
import type { WorkshopMap } from '@/services/steam'

import { workshopMapRepo } from '@/data'
import { logger } from '@/logging'
import { fetchWorkshopMaps } from '@/services/steam'
import { hours } from '@/utils/chrono'

// Steam ratings change slowly, so a day old copy is good enough
const WORKSHOP_MAP_TTL_MS = hours(24)

const NO_DETAILS: WorkshopMap = { title: null, imageUrls: [], rating: null }

const toDetails = ({
  title,
  imageUrls,
  rating
}: WorkshopMapRecord): WorkshopMap => ({ title, imageUrls, rating })

// Before: ['1', '2', '3'] with rows for 1 (synced now) and 2 (synced 2 days ago)
// After: ['2', '3']
export const findStaleWorkshopIds = (
  workshopIds: string[],
  records: WorkshopMapRecord[],
  now = Date.now()
) => {
  const syncedAt = new Map(
    records.map(record => [String(record.workshopId), record.syncedAt])
  )

  return workshopIds.filter(id => {
    const synced = syncedAt.get(id)

    return !synced || now - synced.getTime() > WORKSHOP_MAP_TTL_MS
  })
}

// Cached Steam details by workshop id. Stale tells the page to ask for a
// refresh, while it shows the cached copy
export const loadWorkshopMaps = async (workshopIds: string[]) => {
  const ids = [...new Set(workshopIds)]
  const records = await workshopMapRepo.findByIds(ids)

  return {
    workshopMaps: new Map(
      records.map(record => [String(record.workshopId), toDetails(record)])
    ),
    stale: findStaleWorkshopIds(ids, records).length > 0
  }
}

// Pages show the cached copy at once and call this when it is stale, so a
// Steam failure only leaves the old copy in place
export const refreshWorkshopMaps = async (
  workshopIds: string[],
  teamId: string
) => {
  const ids = [...new Set(workshopIds)]
  const records = await workshopMapRepo.findByIds(ids)
  const staleIds = findStaleWorkshopIds(ids, records)

  if (staleIds.length === 0) {
    return { refreshed: 0 }
  }

  const maps = await fetchWorkshopMaps(staleIds).catch((err: unknown) => {
    logger.warn({ err, teamId }, 'Steam workshop maps unavailable')

    return null
  })

  if (!maps) {
    return { refreshed: 0 }
  }

  // Steam leaves out removed or private items, and items it fails to load for
  // a moment. Those keep their cached copy, or get an empty row, and either
  // way Steam isn't asked about them again until the TTL ends
  const cached = new Map(
    records.map(record => [String(record.workshopId), toDetails(record)])
  )

  await workshopMapRepo.upsert(
    staleIds.map(id => ({
      workshopId: Number(id),
      ...(maps.get(id) ?? cached.get(id) ?? NO_DETAILS)
    }))
  )

  return { refreshed: staleIds.length }
}
