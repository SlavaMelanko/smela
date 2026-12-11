import { Hono } from 'hono'

import type { AppContext } from '@/context'

import { setSteamConnectStateCookie } from '@/net/http'
import {
  disconnectSteam,
  getSteamAccount,
  startSteamConnect,
  syncSteamAccount
} from '@/use-cases/user'

export const steamRoute = new Hono<AppContext>()

steamRoute.get('/me/steam', async c => {
  const user = c.get('user')

  return c.json(await getSteamAccount(user.id))
})

// Browser navigation can't carry the bearer token, so the client asks for the
// Steam URL here and redirects itself. The cookie ties the callback to this browser
steamRoute.post('/me/steam/connect', async c => {
  const user = c.get('user')
  const { url, state } = await startSteamConnect(user.id)

  setSteamConnectStateCookie(c, state)

  return c.json({ url })
})

steamRoute.post('/me/steam/sync', async c => {
  const user = c.get('user')

  return c.json(await syncSteamAccount(user.id))
})

steamRoute.delete('/me/steam', async c => {
  const user = c.get('user')

  await disconnectSteam(user.id)

  return c.json({ success: true })
})
