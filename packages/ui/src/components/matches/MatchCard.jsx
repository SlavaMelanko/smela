import {
  Card,
  Collapsible,
  CollapsibleContent,
  Separator
} from '@ui/components/ui'

import { MatchHeader } from './MatchHeader'
import { MatchPlayerStats } from './MatchPlayerStats'
import { MatchTeamStats } from './MatchTeamStats'

export const MatchCard = ({ match, defaultOpen = false }) => (
  <Card>
    <Collapsible
      defaultOpen={defaultOpen}
      className='group/collapsible flex flex-col gap-4'
    >
      <MatchHeader match={match} />
      <Separator />
      <MatchPlayerStats match={match} />
      <CollapsibleContent>
        <Separator className='mb-4' />
        <MatchTeamStats match={match} />
      </CollapsibleContent>
    </Collapsible>
  </Card>
)
