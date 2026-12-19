import { Sessions, useSessionDate } from '@ui/components/sessions'
import { useSessionLinkDialogs } from '@ui/hooks/useSessionLinkDialogs'

import { CreateSessionsFromMatches } from './CreateSessionsFromMatches'

// Admin view: link controls on every session, and a way to put older
// matches into sessions
export const ManagedSessions = ({
  teamId,
  sessions,
  getMatchLink,
  unassignedMatchCount
}) => {
  const formatSessionDate = useSessionDate()
  const { openAddLinkDialog, openRemoveLinkDialog } =
    useSessionLinkDialogs(teamId)

  return (
    <div className='flex flex-col gap-4'>
      {unassignedMatchCount > 0 && (
        <CreateSessionsFromMatches
          teamId={teamId}
          matchCount={unassignedMatchCount}
        />
      )}
      <Sessions
        sessions={sessions}
        getMatchLink={getMatchLink}
        onAddLink={session =>
          openAddLinkDialog(session, formatSessionDate(session.date))
        }
        onRemoveLink={openRemoveLinkDialog}
      />
    </div>
  )
}
