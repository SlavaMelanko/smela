import { env } from '@/env'

const OPENID_URL = 'https://steamcommunity.com/openid/login'
// Namespace identifier fixed by the OpenID 2.0 spec, not a request URL. Must stay http
const OPENID_NS = 'http://specs.openid.net/auth/2.0'
const IDENTIFIER_SELECT = `${OPENID_NS}/identifier_select`
const CLAIMED_ID_PATTERN =
  /^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/

// Steam sends the user back to our own callback route
const CALLBACK_PATH = '/api/v1/auth/steam/callback'

// The state ties the Steam round trip to the user who started it
const buildReturnTo = (state: string) => {
  const url = new URL(CALLBACK_PATH, env.BE_BASE_URL)
  url.searchParams.set('state', state)

  return url.toString()
}

export const buildAuthUrl = (state: string): string => {
  const params = new URLSearchParams({
    'openid.ns': OPENID_NS,
    'openid.mode': 'checkid_setup',
    'openid.return_to': buildReturnTo(state),
    'openid.realm': new URL(env.BE_BASE_URL).origin,
    'openid.identity': IDENTIFIER_SELECT,
    'openid.claimed_id': IDENTIFIER_SELECT
  })

  return `${OPENID_URL}?${params}`
}

// Steam signs the assertion. Ask Steam to confirm it, then read the SteamID64.
// Returns undefined when the assertion is invalid
export const verifyAssertion = async (
  query: Record<string, string>,
  state: string
): Promise<string | undefined> => {
  const claimedId = CLAIMED_ID_PATTERN.exec(query['openid.claimed_id'] ?? '')

  if (!claimedId || query['openid.return_to'] !== buildReturnTo(state)) {
    return undefined
  }

  const res = await fetch(OPENID_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      ...query,
      'openid.mode': 'check_authentication'
    })
  })

  const body = await res.text()

  return res.ok && /^is_valid:true$/m.test(body) ? claimedId[1] : undefined
}
