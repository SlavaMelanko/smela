import { TextSeparator } from '@ui/components/Separator'
import { useLocale } from '@ui/hooks/useLocale'
import { datePreset } from '@ui/lib/format/date'

import {
  AppearanceOption,
  AppearanceOptions,
  AppearanceSection
} from '../Appearance'

export const DateFormat = ({ value, onChange }) => {
  const { t, formatDate } = useLocale()

  return (
    <AppearanceSection>
      <TextSeparator text={t('format.date.name')} align='left' />
      <AppearanceOptions aria-label={t('format.date.name')}>
        {Object.entries(datePreset).map(([key, options]) => (
          <AppearanceOption
            key={key}
            selected={value === key}
            onClick={() => onChange(key)}
            label={t(`format.date.values.${key}`)}
            description={formatDate(new Date(), options)}
          />
        ))}
      </AppearanceOptions>
    </AppearanceSection>
  )
}
