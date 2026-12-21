import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { useNotifications } from '@ui/hooks/useNotifications'
import { useNavigate } from '@ui/hooks/useRouter'

import { Notifications } from './Notifications'

export const NotificationPanel = ({ open, onOpenChange }) => {
  const { inboxNotifications } = useNotifications()
  const { t } = useLocale()
  const navigate = useNavigate()

  const openRedirect = notification => {
    if (notification.redirect) {
      navigate(notification.redirect)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex flex-col gap-0 w-full! sm:w-auto! sm:min-w-105'>
        <SheetHeader className='h-11 py-0 px-4 flex-row items-center justify-between bg-sidebar border-b border-sidebar-border'>
          <SheetTitle className='text-base'>{t('notifications')}</SheetTitle>
        </SheetHeader>

        <div className='flex-1 overflow-y-auto p-4'>
          <Notifications
            notifications={inboxNotifications}
            onAction={openRedirect}
          />
        </div>
      </SheetContent>
    </Sheet>
  )
}
