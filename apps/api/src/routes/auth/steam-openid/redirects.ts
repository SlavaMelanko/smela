import { env } from '@/env'

// The frontend turns the query param into a toast
const buildAccountUrl = (param: 'steam' | 'steam_error', value: string) => {
  const url = new URL(`${env.FE_USER_URL}/account`)
  url.searchParams.set(param, value)

  return url.toString()
}

export const connectedUrl = () => buildAccountUrl('steam', 'connected')

export const errorUrl = (code: string) => buildAccountUrl('steam_error', code)
