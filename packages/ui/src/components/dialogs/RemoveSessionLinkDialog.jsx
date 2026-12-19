import {
  Button,
  DialogBody,
  DialogControls,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

export const RemoveSessionLinkDialog = ({ link, onClose, onConfirm }) => {
  const { t } = useLocale()

  return (
    <>
      <DialogHeader onClose={onClose}>
        <DialogTitle>{t('sessionLink.remove.title')}</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <DialogDescription>
          {t('sessionLink.remove.description', { title: link.title })}
        </DialogDescription>
        <DialogControls>
          <Button variant='outline' onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button variant='destructive' onClick={onConfirm}>
            {t('sessionLink.remove.cta')}
          </Button>
        </DialogControls>
      </DialogBody>
    </>
  )
}
