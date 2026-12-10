import { SteamAccountCard } from '@ui/components/profile'
import { TextSeparator } from '@ui/components/Separator'
import { ErrorState } from '@ui/components/states'
import { useLocale } from '@ui/hooks/useLocale'
import { useTeamMemberSteam } from '@ui/hooks/useTeam'

// Read-only: only the owner can sync or disconnect. Renders nothing when not connected
export const MemberSteam = ({ teamId, memberId }) => {
  const { t } = useLocale()
  const {
    data: steam,
    isPending,
    isError,
    error
  } = useTeamMemberSteam(teamId, memberId)

  if (isError) {
    return <ErrorState error={error} />
  }

  if (isPending || !steam) {
    return null
  }

  return (
    <>
      <TextSeparator text={t('steam.name')} align='left' />
      <SteamAccountCard steam={steam} />
    </>
  )
}
