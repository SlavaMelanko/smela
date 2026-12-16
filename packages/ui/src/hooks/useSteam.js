import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { userApi } from '@ui/services/backend'

export const steamKeys = {
  all: () => ['steam']
}

export const useSteamAccount = ({ enabled = true } = {}) =>
  useQuery({
    queryKey: steamKeys.all(),
    queryFn: userApi.getSteam,
    select: data => data.steam,
    enabled
  })

// Resolves with the Steam sign-in url, the caller decides how to open it
export const useConnectSteam = () =>
  useMutation({ mutationFn: userApi.connectSteam })

export const useSyncSteam = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: userApi.syncSteam,
    onSuccess: data => queryClient.setQueryData(steamKeys.all(), data)
  })
}

export const useDisconnectSteam = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: userApi.disconnectSteam,
    onSuccess: () => queryClient.setQueryData(steamKeys.all(), { steam: null })
  })
}
