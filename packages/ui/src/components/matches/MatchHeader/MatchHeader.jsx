import { TimeAgoBadge } from '@ui/components/badges'

import { ExpandToggle } from './ExpandToggle'
import { MapName } from './MapName'
import { MapThumb } from './MapThumb'
import { MatchScore } from './MatchScore'

// Equal side columns keep the score centered on the card
export const MatchHeader = ({ match }) => (
  <div className='grid grid-cols-[1fr_auto_1fr] items-center gap-3'>
    <div className='flex min-w-0 items-center gap-3'>
      <MapThumb map={match.map} />
      <MapName map={match.map} />
    </div>
    <MatchScore match={match} />
    <div className='flex items-center justify-end gap-4'>
      <TimeAgoBadge
        date={match.endedAt}
        className='whitespace-nowrap text-sm text-muted-foreground'
      />
      <ExpandToggle />
    </div>
  </div>
)
