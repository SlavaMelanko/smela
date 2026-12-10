import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { userApi } from '@ui/services/backend'

export const steamKeys = {
  all: () => ['steam']
}

export const useSteamAccount = () =>
  useQuery({
    queryKey: steamKeys.all(),
    queryFn: userApi.getSteam,
    select: data => data.steam
  })

// Hands the browser over to Steam. The API redirects back to /profile
export const useConnectSteam = () =>
  useMutation({
    mutationFn: userApi.connectSteam,
    onSuccess: ({ url }) => {
      window.location.href = url
    }
  })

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
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: steamKeys.all() })
  })
}
