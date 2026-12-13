import { ExternalLink } from '../ExternalLink'

export const PlayerName = ({ player }) => (
  <ExternalLink url={player.profileUrl} className='text-sm font-medium'>
    {player.name}
  </ExternalLink>
)
