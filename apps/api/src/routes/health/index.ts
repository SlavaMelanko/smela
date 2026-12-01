import { sql } from 'drizzle-orm'
import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { db } from '@/data'
import { HttpStatus } from '@/net/http'

export const healthRoute = new Hono<AppContext>()

// Liveness: the process is up. No I/O, so a database outage can't fail it
healthRoute.get('/', c => c.json({ status: 'ok' }))

// Readiness: the database answers
healthRoute.get('/ready', async c => {
  try {
    await db.execute(sql`select 1`)

    return c.json({ status: 'ok' })
  } catch {
    return c.json({ status: 'unavailable' }, HttpStatus.SERVICE_UNAVAILABLE)
  }
})
