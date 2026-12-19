import {
  Card,
  Collapsible,
  CollapsibleContent,
  Separator
} from '@ui/components/ui'
import { cn } from '@ui/lib/utils'
import { useState } from 'react'

import { ExpandToggle } from './ExpandToggle'
import { MatchCardView } from './match'
import { MatchHeader } from './MatchHeader'
import { MatchPlayerStats } from './MatchPlayerStats'
import { MatchTeamStats } from './MatchTeamStats'
import { ToggleRow } from './ToggleRow'

const highlightClass = 'ring-2 ring-primary'

const TeamCard = ({ match, className }) => (
  <Card className={cn('gap-4', className)}>
    <MatchHeader match={match} />
    <Separator />
    <MatchPlayerStats match={match} />
    <Separator />
    <MatchTeamStats match={match} />
  </Card>
)

// Personal and minimal cards hide team stats until the viewer expands them
const CollapsibleCard = ({ match, view, defaultOpen, className }) => {
  const [open, setOpen] = useState(defaultOpen)
  const toggle = () => setOpen(prev => !prev)

  return (
    <Card className={className}>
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
  defaultOpen = false,
  highlighted = false
}) => {
  const className = highlighted ? highlightClass : undefined

  return view === MatchCardView.Team ? (
    <TeamCard match={match} className={className} />
  ) : (
    <CollapsibleCard
      match={match}
      view={view}
      defaultOpen={defaultOpen}
      className={className}
    />
  )
}
