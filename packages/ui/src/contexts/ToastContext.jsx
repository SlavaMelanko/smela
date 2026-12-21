import { Toaster } from '@ui/components/notifications'
import { createContext, useCallback, useMemo } from 'react'
import { toast } from 'sonner'

const ToastContext = createContext(undefined)

export const ToastProvider = ({ children }) => {
  const showSuccessToast = useCallback(message => toast.success(message), [])
  const showErrorToast = useCallback(message => toast.error(message), [])
  const showInfoToast = useCallback(message => toast.info(message), [])

  const value = useMemo(
    () => ({ showSuccessToast, showErrorToast, showInfoToast }),
    [showSuccessToast, showErrorToast, showInfoToast]
  )

  return (
    <ToastContext value={value}>
      {children}
      <Toaster />
    </ToastContext>
  )
}

export default ToastContext
