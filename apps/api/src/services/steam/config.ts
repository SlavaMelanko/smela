import { env } from '@/env'

import { SteamNotConfiguredError } from './errors'

// The single place that decides whether the Steam feature is on
export const requireSteamApiKey = () => {
  if (!env.STEAM_WEB_API_KEY) {
    throw new SteamNotConfiguredError()
  }

  return env.STEAM_WEB_API_KEY
}
