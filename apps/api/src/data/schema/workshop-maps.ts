import { sql } from 'drizzle-orm'
import {
  bigint,
  pgTable,
  real,
  text,
  timestamp,
  varchar
} from 'drizzle-orm/pg-core'

// Steam workshop details, cached so pages don't call Steam on every view.
// No foreign key from matches: a match is saved even if Steam never answers
export const workshopMapsTable = pgTable('workshop_maps', {
  workshopId: bigint('workshop_id', { mode: 'number' }).primaryKey(),
  // Missing for a removed or private item. Its row still records the sync,
  // so Steam isn't asked again until the TTL ends
  title: varchar('title', { length: 255 }),
  // Cover first, then the additional previews in Steam order. Full URLs,
  // because Steam gives no stable id to build them from
  imageUrls: text('image_urls')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  // 0-5 in half-star steps, missing without votes
  rating: real('rating'),
  syncedAt: timestamp('synced_at', { withTimezone: true })
    .notNull()
    .defaultNow()
})
