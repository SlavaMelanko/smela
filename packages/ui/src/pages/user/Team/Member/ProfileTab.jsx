import { FieldName, ProfileSection } from '@ui/components/profile'
import { TextSeparator } from '@ui/components/Separator'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useLocale } from '@ui/hooks/useLocale'
import { useUpdateTeamMember } from '@ui/hooks/useTeam'

import { SteamTab } from '../../Account/SteamTab'
import { MemberSteam } from './MemberSteam'

export const ProfileTab = ({ team, member, canManageUsers = false }) => {
  const { t } = useLocale()
  const { user: me } = useCurrentUser()
  const { mutate, isPending: isUpdating } = useUpdateTeamMember(
    team?.id,
    member?.id,
    me?.id
  )

  const update = (data, options) => mutate({ member: data }, options)

  return (
    <div className='flex flex-col gap-6'>
      <TextSeparator text={t('personal')} align='left' />
      <ProfileSection
        user={member}
        update={update}
        isUpdating={isUpdating}
        formFields={{ [FieldName.STATUS]: false }}
        // Only the user can edit their own profile, team managers cannot
        canManageUsers={canManageUsers}
      />
      {canManageUsers ? (
        <>
          <TextSeparator text={t('steam.name')} align='left' />
          <SteamTab />
        </>
      ) : (
        <MemberSteam teamId={team?.id} memberId={member?.id} />
      )}
    </div>
  )
}
