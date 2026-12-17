import { Button, Spinner } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'

export const SubmitButton = ({ className, isLoading, disabled, children }) => {
  const { t } = useLocale()
  const showSpinner = useSpinDelay(isLoading)

  return (
    <Button
      type='submit'
      className={className}
      disabled={isLoading || showSpinner || disabled}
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
