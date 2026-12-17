import { Link } from '@ui/components/links'
import { useLocale } from '@ui/hooks/useLocale'

// Renders a link only when a URL is present. External links open in a new
// tab without a visual cue, so only screen readers announce it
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
      className={className}
    >
      {children}
      <span className='sr-only'>{t('link.newTab')}</span>
    </Link>
  )
}
