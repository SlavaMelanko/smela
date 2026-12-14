import { SteamReturnPage } from '@smela/contracts'
import { z } from 'zod'

export const connectSteamSchema = z
  .object({
    returnTo: z.enum(SteamReturnPage).default(SteamReturnPage.Account)
  })
  .strict()
