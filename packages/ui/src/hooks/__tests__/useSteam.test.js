import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { userApi } from '@ui/services/backend'
import { createElement } from 'react'

import { steamKeys, useDisconnectSteam, useSyncSteam } from '../useSteam'

vi.mock('@ui/services/backend', () => ({
  userApi: {
    getSteam: vi.fn(),
    connectSteam: vi.fn(),
    syncSteam: vi.fn(),
    disconnectSteam: vi.fn()
  }
}))

const setup = hook => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })
  const wrapper = ({ children }) =>
    createElement(QueryClientProvider, { client: queryClient }, children)

  return { queryClient, ...renderHook(hook, { wrapper }) }
}

describe('useSteam mutations', () => {
  it('sync replaces the cached Steam account', async () => {
    const data = { steam: { steamId: '1', personaName: 'new' } }

    userApi.syncSteam.mockResolvedValue(data)
    const { queryClient, result } = setup(() => useSyncSteam())

    await act(() => result.current.mutateAsync())

    expect(queryClient.getQueryData(steamKeys.all())).toEqual(data)
  })

  it('disconnect clears the cached Steam account', async () => {
    userApi.disconnectSteam.mockResolvedValue()
    const { queryClient, result } = setup(() => useDisconnectSteam())

    queryClient.setQueryData(steamKeys.all(), { steam: { steamId: '1' } })

    result.current.mutate()

    await waitFor(() =>
      expect(queryClient.getQueryData(steamKeys.all())).toEqual({ steam: null })
    )
  })
})
