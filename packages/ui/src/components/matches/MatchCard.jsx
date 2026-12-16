import {
  Card,
  Collapsible,
  CollapsibleContent,
  Separator
} from '@ui/components/ui'
import { useState } from 'react'

import { MatchHeader } from './MatchHeader'
import { MatchPlayerStats } from './MatchPlayerStats'
import { MatchTeamStats } from './MatchTeamStats'

export const MatchCard = ({
  match,
  withPersonalStats = true,
  defaultOpen = false
}) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Card>
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className='group/collapsible flex flex-col gap-4'
      >
        <MatchHeader match={match} />
        <Separator />
        <MatchPlayerStats
          match={match}
          withPersonalStats={withPersonalStats}
          onToggle={() => setOpen(prev => !prev)}
        />
        <CollapsibleContent>
          <Separator className='mb-4' />
          <MatchTeamStats match={match} />
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}
