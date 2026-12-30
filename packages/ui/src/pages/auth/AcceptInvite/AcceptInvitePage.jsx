import { Spinner } from '@ui/components/Spinner'
import { useAcceptInvite, useCheckInvite } from '@ui/hooks/useAuth'
import { useLocale } from '@ui/hooks/useLocale'
import { useNavigate } from '@ui/hooks/useRouter'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
import { useToast } from '@ui/hooks/useToast'
import { useUrlParams } from '@ui/hooks/useUrlParams'
import env from '@ui/lib/env'
import { InviteKind } from '@ui/lib/types'
import { useEffect } from 'react'
import { Trans } from 'react-i18next'

import { AuthDescription, AuthHeader, AuthRoot, AuthTitle } from '../Auth'
import { AcceptInviteForm } from './PasswordForm'

// A long team name moves to its own line
const TEAM_NAME_INLINE_MAX = 10

export const AcceptInvitePage = () => {
  const { t, te } = useLocale()
  const { showSuccessToast, showErrorToast } = useToast()
  const navigate = useNavigate()
  const { token } = useUrlParams(['token'])
  const { mutate: acceptInvite, isPending } = useAcceptInvite()
  const { data, isPending: isChecking, isError, error } = useCheckInvite(token)

  useEffect(() => {
    if (!token) {
      navigate('/', { replace: true })
    }
  }, [token, navigate])

  useEffect(() => {
    if (isError) {
      showErrorToast(te(error))
      navigate('/', { replace: true })
    }
  }, [isError, error, te, showErrorToast, navigate])

  const handleAcceptInvite = data => {
    acceptInvite(
      { token, password: data.newPassword, nickname: data.nickname },
      {
        onSuccess: () => {
          showSuccessToast(t('accountReady'))
          navigate('/')
        },
        onError: err => {
          showErrorToast(te(err))
        }
      }
    )
  }

  const isInitialLoad = isChecking && !data
  const showSpinner = useSpinDelay(isInitialLoad)

  if (!token || isError) {
    return null
  }

  if (isInitialLoad || showSpinner) {
    return <Spinner text={t('invite.accept.validating')} />
  }

  const teamName = data.teamName || env.APP_NAME

  return (
    <AuthRoot>
      <AuthHeader>
        <AuthTitle>
          <Trans
            t={t}
            i18nKey='invite.accept.title'
            values={{ name: teamName }}
            components={{
              team: (
                <span
                  className={
                    teamName.length > TEAM_NAME_INLINE_MAX ? 'block' : undefined
                  }
                />
              )
            }}
          />
        </AuthTitle>
        <AuthDescription>
          {t(`invite.accept.description.${data.kind}`)}
        </AuthDescription>
      </AuthHeader>

      <AcceptInviteForm
        isLoading={isPending}
        onSubmit={handleAcceptInvite}
        withNickname={data.kind === InviteKind.Member}
      />
    </AuthRoot>
  )
}
