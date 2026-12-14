import { getAdminMenuItems, getUserMenuItems } from '@ui/components/Sidebar'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { isAdmin, isUser } from '@ui/lib/types'

const filterByPermission = (items, can) =>
  items.filter(item => !item.permission || can(item.permission))

const filterByTeamPermission = (items, canInTeam) =>
  items.filter(item => !item.teamPermission || canInTeam(item.teamPermission))

export const useSidebarMenu = () => {
  const { user: me, teams, invites, can, canInTeam } = useCurrentUser()

  if (isUser(me?.role)) {
    return {
      items: filterByTeamPermission(getUserMenuItems(), canInTeam),
      teams,
      invites
    }
  }

  if (isAdmin(me?.role)) {
    return { items: filterByPermission(getAdminMenuItems(), can) }
  }

  return { items: [] }
}
