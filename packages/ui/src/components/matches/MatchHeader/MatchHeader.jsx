import { TimeAgoBadge } from '@ui/components/badges'

import { MapName } from './MapName'
import { MapThumb } from './MapThumb'
import { MatchScore } from './MatchScore'

// Equal side columns keep the score centered on the card
export const MatchHeader = ({ match, action }) => (
  <div className='grid grid-cols-[1fr_auto_1fr] items-center gap-3'>
    <div className='flex min-w-0 items-center gap-3'>
      <MapThumb map={match.map} />
      <MapName map={match.map} />
    </div>
    <MatchScore match={match} />
    <div className='flex items-center gap-4 justify-self-end'>
      <TimeAgoBadge
        date={match.endedAt}
        className='whitespace-nowrap text-sm text-muted-foreground'
      />
      {action}
    </div>
  </div>
)
