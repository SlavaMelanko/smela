import { SteamAccountCard } from './SteamAccountCard'
import { SteamConnectCard } from './SteamConnectCard'

const steam = {
  steamId: '76561198853876250',
  personaName: 'smela',
  avatarUrl:
    'https://avatars.steamstatic.com/a6ee7d21b764578c482f64d162506d9b3888a35c_full.jpg',
  profileUrl: 'https://steamcommunity.com/profiles/76561198853876250',
  accountCreatedAt: '2018-08-15T07:39:20.000Z',
  connectedAt: '2026-12-10T14:35:07.000Z',
  syncedAt: '2026-12-10T14:35:07.000Z'
}

export default {
  title: 'Steam',
  parameters: { layout: 'centered' },
  decorators: [
    Story => (
      <div className='w-[28rem]'>
        <Story />
      </div>
    )
  ]
}

export const NotConnected = {
  render: () => <SteamConnectCard isPending={false} onConnect={() => {}} />
}

export const Connected = {
  render: () => <SteamAccountCard steam={steam} onSync={() => {}} />
}

export const ConnectedPrivateProfile = {
  render: () => (
    <SteamAccountCard
      steam={{ ...steam, accountCreatedAt: null }}
      onSync={() => {}}
    />
  )
}
