import { renderHook } from '@testing-library/react'
import { useCurrentUser } from '@ui/hooks/useAuth'

import { useSidebarMenu } from '../useSidebarMenu'

vi.mock('@ui/hooks/useAuth', () => ({ useCurrentUser: vi.fn() }))

const renderMenu = (teamPermissions = []) => {
  useCurrentUser.mockReturnValue({
    user: { role: 'user' },
    teams: [],
    invites: [],
    can: () => false,
    canInTeam: permission => teamPermissions.includes(permission)
  })

  const { result } = renderHook(() => useSidebarMenu())

  return result.current.items.map(
    item => item.url ?? item.items.map(sub => sub.url)
  )
}

describe('useSidebarMenu: user menu', () => {
  it('hides Matches without the team view permission', () => {
    expect(renderMenu()).toEqual(['/home'])
  })

  it('shows Matches, Sessions and Maps with the team view permission', () => {
    expect(renderMenu(['view:teams'])).toEqual([
      '/home',
      '/matches',
      '/sessions',
      ['/maps/history', '/maps/legacy']
    ])
  })
})
