import { EmptyState } from '@ui/components/states'
import { useLocale } from '@ui/hooks/useLocale'

import { NotificationCard } from './NotificationCard'

export const Notifications = ({ notifications, onAction }) => {
  const { t } = useLocale()

  if (!notifications.length) {
    return (
      <EmptyState
        className='h-full'
        centered={false}
        text={t('noNewNotifications')}
      />
    )
  }

  return (
    <ul className='flex flex-col gap-4'>
      {notifications.map(notification => (
        <li key={notification.id || notification.title}>
          <NotificationCard
            title={notification.title}
            message={notification.message}
            buttonText={notification.buttonText}
            onClose={() => {
              // TODO: Mark notification as read
            }}
            onAction={() => onAction(notification)}
            type={notification.type}
          />
        </li>
      ))}
    </ul>
  )
}
