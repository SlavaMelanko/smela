import { Link } from '@ui/components/links'

// Renders a link only when a URL is present
export const ExternalLink = ({ url, className, children }) => {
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
    </Link>
  )
}
