import { fn } from 'storybook/test'

export const steamKeys = {
  all: () => ['steam']
}

export const useSteamAccount = fn(() => ({
  isPending: false,
  isError: false,
  isSuccess: true,
  data: null
})).mockName('useSteamAccount')

const mutation = () => ({
  mutate: fn(),
  mutateAsync: fn(),
  isPending: false
})

export const useConnectSteam = fn(mutation).mockName('useConnectSteam')

export const useSyncSteam = fn(mutation).mockName('useSyncSteam')

export const useDisconnectSteam = fn(mutation).mockName('useDisconnectSteam')
