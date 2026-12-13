import { AppError, ErrorCode } from '@/errors'
import { SteamApiError, SteamNotConfiguredError } from '@/services/steam'

const toAppError = (err: unknown) => {
  if (err instanceof SteamNotConfiguredError) {
    return new AppError(ErrorCode.SteamNotConfigured, err.message)
  }

  if (err instanceof SteamApiError) {
    return new AppError(ErrorCode.SteamConnectFailed, err.message)
  }

  return err
}

// Maps Steam service failures to app errors, anything else passes through
export const withSteamErrors = async <T>(call: () => T | Promise<T>) => {
  try {
    return await call()
  } catch (err) {
    throw toAppError(err)
  }
}
