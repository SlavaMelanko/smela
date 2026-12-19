import { SessionLinkForm } from '@ui/components/form'
import {
  DialogBody,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

export const AddSessionLinkDialog = ({ date, onClose, onSubmit }) => {
  const { t } = useLocale()

  return (
    <>
      <DialogHeader onClose={onClose}>
        <DialogTitle>{t('sessionLink.add.title')}</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <DialogDescription>
          {t('sessionLink.add.description', { date })}
        </DialogDescription>
        <SessionLinkForm
          submitLabel={t('sessionLink.add.cta')}
          onSubmit={onSubmit}
        />
      </DialogBody>
    </>
  )
}
