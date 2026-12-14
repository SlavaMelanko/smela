import type { SteamReturnPage } from '@smela/contracts'

import { env } from '@/env'

// The frontend turns the query param into a toast
const buildPageUrl = (
  page: SteamReturnPage,
  param: 'steam' | 'steam_error',
  value: string
) => {
  const url = new URL(`${env.FE_USER_URL}/${page}`)
  url.searchParams.set(param, value)

  return url.toString()
}

export const connectedUrl = (page: SteamReturnPage) =>
  buildPageUrl(page, 'steam', 'connected')

export const errorUrl = (page: SteamReturnPage, code: string) =>
  buildPageUrl(page, 'steam_error', code)
