import { UserPageHeader } from './UserPageHeader'

const HOUR = 60 * 60 * 1000

const user = {
  id: 'u_2',
  nickname: 'Slava',
  email: 'slava@example.com',
  role: 'user',
  lastActive: new Date(Date.now() - 2 * HOUR).toISOString()
}

const withContainer = Story => (
  <div className='mx-auto w-full max-w-3xl'>
    <Story />
  </div>
)

export default {
  title: 'Components/PageHeader',
  decorators: [withContainer],
  parameters: { layout: 'padded' }
}

export const User = {
  render: () => <UserPageHeader user={user} />
}
