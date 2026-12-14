import { useLocale } from '@ui/hooks/useLocale'
import { useLocation, useNavigate, useSearchParams } from '@ui/hooks/useRouter'
import { useToast } from '@ui/hooks/useToast'
import { useEffect, useRef } from 'react'

// Shows the result the API put in ?steam=connected or ?steam_error=<code>,
// then clears it so a reload can't replay it
export const useSteamToast = () => {
  const { t } = useLocale()
  const { showSuccessToast, showErrorToast } = useToast()
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const shown = useRef(false)

  const isConnected = params.get('steam') === 'connected'
  const errorCode = params.get('steam_error')

  useEffect(() => {
    if (shown.current || !(isConnected || errorCode)) {
      return
    }

    shown.current = true

    if (isConnected) {
      showSuccessToast(t('steam.connected'))
    } else {
      showErrorToast(
        t(`backend.${errorCode}`, { defaultValue: t('error.unknown') })
      )
    }

    navigate({ pathname, hash }, { replace: true })
  }, [
    isConnected,
    errorCode,
    showSuccessToast,
    showErrorToast,
    t,
    navigate,
    pathname,
    hash
  ])
}
