import { Info, Play, Users, Video } from 'lucide-react'

export const TeamTab = {
  GENERAL: 'general',
  MATCHES: 'matches',
  SESSIONS: 'sessions',
  MEMBERS: 'members'
}

// Users see matches and sessions on their own pages, so only the admin team
// page asks for those tabs
export const getTeamTabs = (
  team,
  t,
  { withMatches = false, withSessions = false } = {}
) => [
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
  ...(withSessions
    ? [
        {
          value: TeamTab.SESSIONS,
          icon: Video,
          label: () => t('team.tabs.sessions')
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
