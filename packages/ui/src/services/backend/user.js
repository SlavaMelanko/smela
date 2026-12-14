import { apiClient } from './apiClient'
import {
  ME_PATH,
  STEAM_CONNECT_PATH,
  STEAM_PATH,
  STEAM_SYNC_PATH,
  UPDATE_PASSWORD_PATH
} from './paths'

export const userApi = {
  getCurrentUser() {
    return apiClient.get(ME_PATH)
  },

  updateUser(data) {
    return apiClient.patch(ME_PATH, data)
  },

  updatePassword(data) {
    return apiClient.patch(UPDATE_PASSWORD_PATH, data)
  },

  getSteam() {
    return apiClient.get(STEAM_PATH)
  },

  connectSteam(data) {
    return apiClient.post(STEAM_CONNECT_PATH, data)
  },

  syncSteam() {
    return apiClient.post(STEAM_SYNC_PATH)
  },

  disconnectSteam() {
    return apiClient.delete(STEAM_PATH)
  }
}
