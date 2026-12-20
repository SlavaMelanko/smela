import type { WorkshopMapRecord } from '@/data'

import { workshopMapRepo } from '@/data'
import { logger } from '@/logging'
import { fetchWorkshopMaps } from '@/services/steam'
import { hours } from '@/utils/chrono'

// Steam ratings change slowly, so a day old copy is good enough
const WORKSHOP_MAP_TTL_MS = hours(24)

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

// Pages show the cached copy at once and call this when it is stale, so a
// Steam failure only leaves the old copy in place
export const refreshWorkshopMaps = async (
  workshopIds: string[],
  teamId: string
) => {
  const ids = [...new Set(workshopIds)]
  const staleIds = findStaleWorkshopIds(
    ids,
    await workshopMapRepo.findByIds(ids)
  )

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

  // Removed or private items get an empty row, so Steam isn't asked about
  // them again until the TTL ends
  await workshopMapRepo.upsert(
    staleIds.map(id => ({
      workshopId: Number(id),
      title: null,
      imageUrls: [],
      rating: null,
      ...maps.get(id)
    }))
  )

  return { refreshed: staleIds.length }
}
