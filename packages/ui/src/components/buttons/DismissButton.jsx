import { Button } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'
import { X } from 'lucide-react'

export const DismissButton = ({ onClick, className }) => {
  const { t } = useLocale()

  return (
    <Button
      variant='ghost'
      size='icon-xs'
      className={cn('text-muted-foreground', className)}
      aria-label={t('dismiss')}
      title={t('dismiss')}
      onClick={onClick}
    >
      <X className='size-4' />
    </Button>
  )
}
