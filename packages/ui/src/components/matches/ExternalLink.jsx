import { linkVariants } from '@ui/components/links'
import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'

// Renders a link only when a URL is present. External links open in a new
// tab without a visual cue, so only screen readers announce it. A plain anchor,
// because dialogs render outside the router
export const ExternalLink = ({ url, className, children }) => {
  const { t } = useLocale()

  if (!url) {
    return <span className={className}>{children}</span>
  }

  return (
    <a
      href={url}
      target='_blank'
      rel='noopener noreferrer'
      // Anchors the hidden hint inside the link, so a truncated title clips
      // it instead of pushing it past the page edge
      className={cn(
        linkVariants({ size: 'sm', underline: 'hover' }),
        'relative',
        className
      )}
    >
      {children}
      <span className='sr-only'>{t('link.newTab')}</span>
    </a>
  )
}
