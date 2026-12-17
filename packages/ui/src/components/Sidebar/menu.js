import {
  Cog,
  Home,
  LayoutDashboard,
  MapIcon,
  Play,
  ShieldCheck,
  User,
  Users
} from 'lucide-react'

export const getUserMenuItems = () => [
  {
    title: 'sidebar.home',
    url: '/home',
    icon: Home
  },
  {
    title: 'sidebar.matches',
    url: '/matches',
    icon: Play,
    teamPermission: 'view:teams'
  },
  {
    title: 'sidebar.maps',
    url: '/maps',
    icon: MapIcon,
    teamPermission: 'view:teams'
  }
]

export const getAdminMenuItems = () => [
  {
    title: 'sidebar.dashboard',
    url: '/dashboard',
    icon: LayoutDashboard
  },
  {
    title: 'sidebar.users',
    url: '/users',
    icon: User
  },
  {
    title: 'sidebar.teams',
    url: '/teams',
    icon: Users,
    permission: 'view:teams'
  },
  {
    title: 'sidebar.admins',
    url: '/admins',
    icon: ShieldCheck,
    permission: 'view:admins'
  },
  {
    title: 'sidebar.system',
    url: '/system',
    icon: Cog,
    permission: 'view:system'
  }
]
