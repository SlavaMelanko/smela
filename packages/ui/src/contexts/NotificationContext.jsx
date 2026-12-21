import { NotificationPanel } from '@ui/components/notifications'
import { createContext, useCallback, useMemo, useState } from 'react'

const NotificationContext = createContext(undefined)

export const NotificationProvider = ({
  children,
  initialNotifications = []
}) => {
  const [inboxNotifications, setInboxNotifications] =
    useState(initialNotifications)

  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false)
  const openNotificationPanel = useCallback(
    () => setIsNotificationPanelOpen(true),
    []
  )
  const closeNotificationPanel = useCallback(
    () => setIsNotificationPanelOpen(false),
    []
  )
  const addInboxNotification = useCallback(newNotification => {
    setInboxNotifications(prev => [...prev, newNotification])
  }, [])

  const value = useMemo(
    () => ({
      inboxNotifications,
      addInboxNotification,
      isNotificationPanelOpen,
      openNotificationPanel,
      closeNotificationPanel
    }),
    [
      inboxNotifications,
      addInboxNotification,
      isNotificationPanelOpen,
      openNotificationPanel,
      closeNotificationPanel
    ]
  )

  return (
    <NotificationContext value={value}>
      {children}
      <NotificationPanel
        open={isNotificationPanelOpen}
        onOpenChange={setIsNotificationPanelOpen}
      />
    </NotificationContext>
  )
}

export default NotificationContext
