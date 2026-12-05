import { ChevronIcon } from '@ui/components/icons'
import { Button, CollapsibleTrigger } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

export const ExpandToggle = () => {
  const { t } = useLocale()

  return (
    <CollapsibleTrigger
      render={<Button variant='outline' size='icon-sm' />}
      aria-label={t('match.toggle')}
    >
      <ChevronIcon className='group-data-open/collapsible:rotate-180' />
    </CollapsibleTrigger>
  )
}
