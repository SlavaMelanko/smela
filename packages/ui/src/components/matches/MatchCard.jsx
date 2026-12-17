import {
  Card,
  Collapsible,
  CollapsibleContent,
  Separator
} from '@ui/components/ui'
import { useState } from 'react'

import { ExpandToggle } from './ExpandToggle'
import { MatchCardView } from './match'
import { MatchHeader } from './MatchHeader'
import { MatchPlayerStats } from './MatchPlayerStats'
import { MatchTeamStats } from './MatchTeamStats'
import { ToggleRow } from './ToggleRow'

const TeamCard = ({ match }) => (
  <Card className='gap-4'>
    <MatchHeader match={match} />
    <Separator />
    <MatchPlayerStats match={match} />
    <Separator />
    <MatchTeamStats match={match} />
  </Card>
)

// Personal and minimal cards hide team stats until the viewer expands them
const CollapsibleCard = ({ match, view, defaultOpen }) => {
  const [open, setOpen] = useState(defaultOpen)
  const toggle = () => setOpen(prev => !prev)

  return (
    <Card>
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className='group/collapsible flex flex-col gap-4'
      >
        {view === MatchCardView.Minimal ? (
          <ToggleRow onToggle={toggle}>
            <MatchHeader match={match} action={<ExpandToggle />} />
          </ToggleRow>
        ) : (
          <>
            <MatchHeader match={match} />
            <Separator />
            <ToggleRow onToggle={toggle}>
              <MatchPlayerStats match={match} action={<ExpandToggle />} />
            </ToggleRow>
          </>
        )}
        <CollapsibleContent>
          <Separator className='mb-4' />
          <MatchTeamStats match={match} />
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

export const MatchCard = ({
  match,
  view = MatchCardView.Personal,
  defaultOpen = false
}) =>
  view === MatchCardView.Team ? (
    <TeamCard match={match} />
  ) : (
    <CollapsibleCard match={match} view={view} defaultOpen={defaultOpen} />
  )
