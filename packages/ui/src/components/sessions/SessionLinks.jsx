import { Link } from '@ui/components/links'
import { Button } from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { ExternalLink, X } from 'lucide-react'

export const SessionLinks = ({ links, onRemove }) => {
  const { t } = useLocale()

  if (!links.length) {
    return (
      <p className='text-sm text-muted-foreground'>{t('session.noLinks')}</p>
    )
  }

  return (
    <ul className='flex flex-wrap gap-2'>
      {links.map(link => (
        <li
          key={link.id}
          className='flex min-w-0 items-center gap-1 rounded-md border bg-muted/40 py-1 pr-1 pl-2'
        >
          <ExternalLink className='size-3.5 shrink-0 text-muted-foreground' />
          <Link
            to={link.url}
            size='sm'
            underline='hover'
            openInNewTab
            title={link.url}
            className='relative truncate'
          >
            {link.title}
            <span className='sr-only'>{t('link.newTab')}</span>
          </Link>
          {onRemove && (
            <Button
              variant='ghost'
              size='icon-xs'
              aria-label={t('sessionLink.remove.label', { title: link.title })}
              onClick={() => onRemove(link)}
            >
              <X />
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
