import { Button } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { useCreateTeamSessionsFromMatches } from '@ui/hooks/useTeam'
import { useToast } from '@ui/hooks/useToast'
import { History } from 'lucide-react'

// Matches imported before sessions existed have none, until an admin creates them
export const CreateSessionsFromMatches = ({ teamId, matchCount }) => {
  const { t, te } = useLocale()
  const { showSuccessToast, showErrorToast } = useToast()
  const { mutate: createSessions, isPending } =
    useCreateTeamSessionsFromMatches(teamId)

  const create = () =>
    createSessions(undefined, {
      onSuccess: ({ assignedMatches }) =>
        showSuccessToast(
          t('session.fromMatches.success', { count: assignedMatches })
        ),
      onError: error => showErrorToast(te(error))
    })

  return (
    <div className='flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed px-4 py-3'>
      <p className='text-sm text-muted-foreground'>
        {t('session.fromMatches.description', { count: matchCount })}
      </p>
      <Button variant='outline' size='sm' disabled={isPending} onClick={create}>
        <History />
        {t('session.fromMatches.cta')}
      </Button>
    </div>
  )
}
