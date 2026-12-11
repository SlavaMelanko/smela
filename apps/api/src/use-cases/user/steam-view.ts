import type { SteamAccount } from '@/data'

import { buildAvatarUrl, buildProfileUrl } from '@/services/steam'

export const toSteamView = (account: SteamAccount) => ({
  steamId: account.steamId,
  personaName: account.personaName,
  avatarUrl: buildAvatarUrl(account.avatarHash),
  profileUrl: buildProfileUrl(account.steamId),
  accountCreatedAt: account.accountCreatedAt,
  connectedAt: account.connectedAt,
  syncedAt: account.syncedAt
})
