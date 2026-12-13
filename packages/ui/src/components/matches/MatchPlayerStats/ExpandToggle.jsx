import { ChevronIcon } from '@ui/components/icons'
import { Button, CollapsibleTrigger } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

export const ExpandToggle = () => {
  const { t } = useLocale()

  return (
    <CollapsibleTrigger
      render={
        <Button
          variant='ghost'
          size='icon-sm'
          className='text-muted-foreground group-hover/stats:text-foreground hover:bg-transparent dark:hover:bg-transparent aria-expanded:bg-transparent'
        />
      }
      aria-label={t('match.toggle')}
    >
      <ChevronIcon className='group-data-open/collapsible:rotate-180' />
    </CollapsibleTrigger>
  )
}
