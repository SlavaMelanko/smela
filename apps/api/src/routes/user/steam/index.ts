import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { validateBody } from '@/middleware'
import { setSteamConnectCookie } from '@/net/http'
import {
  disconnectSteam,
  getSteamAccount,
  startSteamConnect,
  syncSteamAccount
} from '@/use-cases/user'

import { connectSteamSchema } from './schema'

export const steamRoute = new Hono<AppContext>()

steamRoute.get('/me/steam', async c => {
  const user = c.get('user')

  return c.json(await getSteamAccount(user.id))
})

// Browser navigation can't carry the bearer token, so the client asks for the
// Steam URL here and redirects itself. The cookie ties the callback to this browser
steamRoute.post(
  '/me/steam/connect',
  validateBody(connectSteamSchema),
  async c => {
    const user = c.get('user')
    const { returnTo } = c.req.valid('json')
    const { url, state } = await startSteamConnect(user.id)

    setSteamConnectCookie(c, { state, returnTo })

    return c.json({ url })
  }
)

steamRoute.post('/me/steam/sync', async c => {
  const user = c.get('user')

  return c.json(await syncSteamAccount(user.id))
})

steamRoute.delete('/me/steam', async c => {
  const user = c.get('user')

  await disconnectSteam(user.id)

  return c.json({ success: true })
})
