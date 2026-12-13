import { useLocale } from '@ui/hooks/useLocale'
import { Star } from 'lucide-react'

export const MvpCount = ({ count }) => {
  const { t } = useLocale()

  if (!count) {
    return null
  }

  return (
    <span
      title={`${t('match.mvp')}: ${count}`}
      className='inline-flex items-center gap-0.5 text-xs leading-none text-muted-foreground'
    >
      <Star className='size-3.5 fill-current' />
      {count > 1 && count}
    </span>
  )
}
