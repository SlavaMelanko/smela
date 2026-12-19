import {
  FormField,
  FormFields,
  FormRoot,
  SubmitButton
} from '@ui/components/form'
import { Input } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { useForm } from 'react-hook-form'

import { FieldName, getDefaultValues, resolver } from './schema'

export const SessionLinkForm = ({ submitLabel, onSubmit }) => {
  const { t } = useLocale()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver,
    defaultValues: getDefaultValues()
  })

  return (
    <FormRoot onSubmit={handleSubmit(data => onSubmit(data))}>
      <FormFields>
        <FormField
          label={t('sessionLink.title.label')}
          name={FieldName.TITLE}
          error={errors[FieldName.TITLE]}
        >
          <Input
            {...register(FieldName.TITLE)}
            placeholder={t('sessionLink.title.placeholder')}
          />
        </FormField>

        <FormField
          label={t('url.label')}
          name={FieldName.URL}
          error={errors[FieldName.URL]}
        >
          <Input {...register(FieldName.URL)} placeholder='https://' />
        </FormField>
      </FormFields>

      <SubmitButton isLoading={isSubmitting}>{submitLabel}</SubmitButton>
    </FormRoot>
  )
}
