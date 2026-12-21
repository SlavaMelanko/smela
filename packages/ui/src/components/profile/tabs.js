import { Key, Lock, Palette, User, Users } from 'lucide-react'

export const ProfileTab = {
  PROFILE: 'profile',
  APPEARANCE: 'appearance',
  SECURITY: 'security',
  MEMBERSHIP: 'membership',
  PERMISSIONS: 'permissions'
}

export const getAdminTabs = t => [
  {
    value: ProfileTab.PROFILE,
    icon: User,
    label: () => t('profile.label')
  },
  {
    value: ProfileTab.PERMISSIONS,
    icon: Key,
    label: () => t('permissions.label')
  }
]

export const getAdminTabValues = () => getAdminTabs(null).map(tab => tab.value)

export const getUserTabs = (hasMembership, canManageTeams, t) => {
  const tabs = [
    {
      value: ProfileTab.PROFILE,
      icon: User,
      label: () => t('profile.label')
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
      label: () => t('permissions.label')
    })
  }

  return tabs
}

export const getUserTabValues = (hasMembership, canManageTeams) =>
  getUserTabs(hasMembership, canManageTeams, null).map(tab => tab.value)

export const getAccountTabs = t => [
  {
    value: ProfileTab.PROFILE,
    icon: User,
    label: () => t('profile.label')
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

export const getAccountTabValues = () =>
  getAccountTabs(null).map(tab => tab.value)
