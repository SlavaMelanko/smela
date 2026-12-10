import { Gamepad2, Key, Lock, Palette, User, Users } from 'lucide-react'

export const ProfileTab = {
  PROFILE: 'profile',
  PERSONAL: 'personal',
  APPEARANCE: 'appearance',
  SECURITY: 'security',
  STEAM: 'steam',
  MEMBERSHIP: 'membership',
  PERMISSIONS: 'permissions'
}

export const getAdminTabs = t => [
  {
    value: ProfileTab.PROFILE,
    icon: User,
    label: () => t('profile.title')
  },
  {
    value: ProfileTab.PERMISSIONS,
    icon: Key,
    label: () => t('permissions.name')
  }
]

export const getAdminTabValues = () => getAdminTabs(null).map(tab => tab.value)

export const getUserTabs = (hasMembership, canManageTeams, t) => {
  const tabs = [
    {
      value: ProfileTab.PROFILE,
      icon: User,
      label: () => t('profile.title')
    }
  ]

  if (hasMembership) {
    tabs.push({
      value: ProfileTab.MEMBERSHIP,
      icon: Users,
      label: () => t('membership')
    })
  }

  if (hasMembership && canManageTeams) {
    tabs.push({
      value: ProfileTab.PERMISSIONS,
      icon: Key,
      label: () => t('permissions.name')
    })
  }

  return tabs
}

export const getUserTabValues = (hasMembership, canManageTeams) =>
  getUserTabs(hasMembership, canManageTeams, null).map(tab => tab.value)

export const getProfileTabs = t => [
  {
    value: ProfileTab.PERSONAL,
    icon: User,
    label: () => t('personal')
  },
  {
    value: ProfileTab.STEAM,
    icon: Gamepad2,
    label: () => t('steam.name')
  },
  {
    value: ProfileTab.APPEARANCE,
    icon: Palette,
    label: () => t('appearance')
  },
  {
    value: ProfileTab.SECURITY,
    icon: Lock,
    label: () => t('security')
  }
]

export const getProfileTabValues = () =>
  getProfileTabs(null).map(tab => tab.value)
