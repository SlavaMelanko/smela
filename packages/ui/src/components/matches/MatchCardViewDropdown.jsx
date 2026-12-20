import { OptionsDropdown } from '@ui/components/OptionsDropdown'
import { useLocale } from '@ui/hooks/useLocale'
import { SlidersVertical } from 'lucide-react'

import { MatchCardView } from './match'

export const MatchCardViewDropdown = ({ className, value, onChange }) => {
  const { t } = useLocale()

  return (
    <OptionsDropdown
      className={className}
      icon={SlidersVertical}
      label={t('match.view.label')}
      options={Object.values(MatchCardView).map(view => ({
        value: view,
        label: t(`match.view.${view}`)
      }))}
      value={value}
      onChange={onChange}
    />
  )
}
