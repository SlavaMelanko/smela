import {
  MatchDetails,
  MatchDetailsSkeleton,
  toMatch
} from '@ui/components/matches'
import { ErrorState } from '@ui/components/states'
import { DialogBody, DialogHeader, DialogTitle } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { useSteamAccount } from '@ui/hooks/useSteam'
import {
  userTeamQueryOptions,
  useTeamMatch,
  useTeamMatchAvatars
} from '@ui/hooks/useTeam'

const MatchContent = ({ teamId, matchId }) => {
  const { data, isPending, isError, error, refetch } = useTeamMatch(
    teamId,
    matchId,
    userTeamQueryOptions
  )
  const { data: avatars } = useTeamMatchAvatars(teamId)
  const { data: steam, isPending: isSteamPending } = useSteamAccount()

  // A failed background refetch keeps the loaded match on screen
  if (isError && !data) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  // Without the Steam account, the score and stats would show no viewer at first
  if (isPending || isSteamPending) {
    return <MatchDetailsSkeleton />
  }

  return <MatchDetails match={toMatch(data, steam?.steamId, { avatars })} />
}

export const MatchDialog = ({ teamId, matchId, onClose }) => {
  const { t } = useLocale()

  return (
    <>
      <DialogHeader onClose={onClose}>
        <DialogTitle>{t('match.stats')}</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <MatchContent teamId={teamId} matchId={matchId} />
      </DialogBody>
    </>
  )
}
