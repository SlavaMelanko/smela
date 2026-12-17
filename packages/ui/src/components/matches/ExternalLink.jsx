import { Link } from '@ui/components/links'
import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'
import { ExternalLink as ExternalLinkIcon } from 'lucide-react'

// Renders a link only when a URL is present. The icon appears on hover and
// focus to show the link opens in a new tab, and always takes its space so
// the text does not shift
export const ExternalLink = ({ url, className, children }) => {
  const { t } = useLocale()

  if (!url) {
    return <span className={className}>{children}</span>
  }

  return (
    <Link
      to={url}
      size='sm'
      underline='hover'
      openInNewTab
      className={cn(
        'group/link inline-flex max-w-full min-w-0 items-center gap-1',
        className
      )}
    >
      <span className='truncate'>{children}</span>
      <ExternalLinkIcon
        aria-hidden
        className='size-[0.8em] shrink-0 opacity-0 transition-opacity group-hover/link:opacity-100 group-focus-visible/link:opacity-100'
      />
      <span className='sr-only'>{t('link.newTab')}</span>
    </Link>
  )
}
