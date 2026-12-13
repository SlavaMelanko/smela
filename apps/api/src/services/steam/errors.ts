// Plain errors: the service knows nothing about HTTP or app error codes
export class SteamApiError extends Error {}

export class SteamNotConfiguredError extends SteamApiError {
  constructor() {
    super('STEAM_WEB_API_KEY is not set')
  }
}
