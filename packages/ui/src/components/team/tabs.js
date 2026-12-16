import { Info, Play, Users } from 'lucide-react'

export const TeamTab = {
  GENERAL: 'general',
  MATCHES: 'matches',
  MEMBERS: 'members'
}

// Users see matches on their own page, so only the admin team page asks for the tab
export const getTeamTabs = (team, t, { withMatches = false } = {}) => [
  {
    value: TeamTab.GENERAL,
    icon: Info,
    label: () => t('team.tabs.general')
  },
  ...(withMatches
    ? [
        {
          value: TeamTab.MATCHES,
          icon: Play,
          label: () => t('team.tabs.matches')
        }
      ]
    : []),
  {
    value: TeamTab.MEMBERS,
    icon: Users,
    label: () =>
      team.memberCount > 0
        ? t('team.tabs.members.withCount', { count: team.memberCount })
        : t('team.tabs.members.label')
  }
]
