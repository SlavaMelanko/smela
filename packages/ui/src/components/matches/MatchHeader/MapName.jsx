import { ExternalLink } from '../ExternalLink'

export const MapName = ({ map }) => (
  <ExternalLink url={map.url} className='truncate text-base font-semibold'>
    {map.name || map.id}
  </ExternalLink>
)
