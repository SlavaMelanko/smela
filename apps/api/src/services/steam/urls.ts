const AVATAR_URL = 'https://avatars.steamstatic.com'
const PROFILE_URL = 'https://steamcommunity.com/profiles'

export const buildProfileUrl = (steamId: string) => `${PROFILE_URL}/${steamId}`

// Sizes: 32px without a suffix, 64px _medium, 184px _full
export const buildAvatarUrl = (avatarHash: string, size = 'full') =>
  `${AVATAR_URL}/${avatarHash}_${size}.jpg`
