import { NotificationProvider } from '@ui/contexts'

import {
  NotificationPanel,
  Notifications,
  NotificationsSkeleton,
  NotificationToggle
} from '.'
import { inboxNotifications } from './notifications.mock'

const OpenPanel = ({ notifications }) => (
  <NotificationProvider initialNotifications={notifications}>
    <NotificationPanel open onOpenChange={() => {}} />
  </NotificationProvider>
)

export default {
  title: 'Components/Notifications'
}

export const Panel = {
  render: () => <OpenPanel notifications={inboxNotifications} />
}

export const EmptyPanel = {
  render: () => <OpenPanel notifications={[]} />
}

// Matches the content width of NotificationPanel
const withPanelWidth = Story => (
  <div className='w-105'>
    <Story />
  </div>
)

export const Cards = {
  decorators: [withPanelWidth],
  render: () => (
    <Notifications notifications={inboxNotifications} onAction={() => {}} />
  )
}

export const Empty = {
  decorators: [withPanelWidth],
  render: () => <Notifications notifications={[]} onAction={() => {}} />
}

export const Loading = {
  decorators: [withPanelWidth],
  render: () => <NotificationsSkeleton />
}

export const Toggle = {
  render: () => (
    <div className='flex gap-4'>
      <NotificationToggle />
      <NotificationToggle unreadCount={3} />
      <NotificationToggle unreadCount={12} />
    </div>
  )
}
