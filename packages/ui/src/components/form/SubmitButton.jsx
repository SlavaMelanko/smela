import { Button, Spinner } from '@ui/components/ui'
import { useDelayedLoading } from '@ui/hooks/useDelayedLoading'
import { useLocale } from '@ui/hooks/useLocale'

export const SubmitButton = ({ className, isLoading, disabled, children }) => {
  const { t } = useLocale()
  const showSpinner = useDelayedLoading(isLoading)

  return (
    <Button
      type='submit'
      className={className}
      disabled={isLoading || disabled}
    >
      {showSpinner ? (
        <>
          <Spinner size={16} />
          {t('processing')}
        </>
      ) : (
        children
      )}
    </Button>
  )
}
