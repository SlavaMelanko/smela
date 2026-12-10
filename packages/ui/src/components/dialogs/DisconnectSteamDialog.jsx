import {
  Button,
  DialogBody,
  DialogControls,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

export const DisconnectSteamDialog = ({ onClose, onConfirm }) => {
  const { t } = useLocale()

  return (
    <>
      <DialogHeader onClose={onClose}>
        <DialogTitle>{t('steam.disconnect.title')}</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <DialogDescription>
          {t('steam.disconnect.description')}
        </DialogDescription>
        <DialogControls>
          <Button variant='outline' onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button variant='destructive' onClick={onConfirm}>
            {t('steam.disconnect.cta')}
          </Button>
        </DialogControls>
      </DialogBody>
    </>
  )
}
