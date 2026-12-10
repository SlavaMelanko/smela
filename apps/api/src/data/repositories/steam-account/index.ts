import { deleteSteamAccount, syncSteamAccount } from './mutations'
import { findBySteamId, findByUserId } from './queries'

export * from './types'

export const steamAccountRepo = {
  delete: deleteSteamAccount,
  findBySteamId,
  findByUserId,
  sync: syncSteamAccount
}
