import {
  connectSteamAccount,
  deleteSteamAccount,
  updateSteamAccount
} from './mutations'
import { findBySteamId, findByUserId } from './queries'

export * from './types'

export const steamAccountRepo = {
  connect: connectSteamAccount,
  delete: deleteSteamAccount,
  findBySteamId,
  findByUserId,
  update: updateSteamAccount
}
