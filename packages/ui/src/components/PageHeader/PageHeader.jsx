import { CopyButton } from '@ui/components/buttons'
import { Link } from '@ui/components/links'
import { EmailLink } from '@ui/components/links/EmailLink'
import { SvgWrapper } from '@ui/components/svg'
import { cn } from '@ui/lib/utils'
import { Globe } from 'lucide-react'

export const PageHeader = ({ children }) => (
  <div className='flex items-center justify-between gap-3'>{children}</div>
)

export const PageHeaderGroup = ({ children, className }) => (
  <div className={cn('flex min-w-0 items-center gap-3', className)}>
    {children}
  </div>
)

export const PageHeaderIcon = ({ icon: Icon }) => (
  <div className='flex size-10 items-center justify-center'>
    <Icon className='size-8 text-primary' />
  </div>
)

export const PageHeaderSvgIcon = ({ svg, label }) => (
  <div className='flex size-10 items-center justify-center'>
    <SvgWrapper svg={svg} size={32} label={label} />
  </div>
)

export const PageHeaderContent = ({ children }) => (
  <div className='min-w-0'>{children}</div>
)

export const PageHeaderTitle = ({ children }) => (
  <h1 className='text-2xl font-semibold'>{children}</h1>
)

export const PageHeaderDescription = ({ children }) => (
  <p className='text-sm text-muted-foreground'>{children}</p>
)

export const PageHeaderWebsite = ({ url }) => {
  if (!url) {
    return null
  }

  return (
    <div className='group/copy flex min-w-0 items-center gap-1'>
      <Link
        to={url}
        size='sm'
        underline='none'
        openInNewTab
        className='inline-flex min-w-0 items-center gap-1'
      >
        <Globe className='size-3.5' />
        <span className='truncate'>{url}</span>
      </Link>
      <CopyButton value={url} />
    </div>
  )
}

export const PageHeaderEmail = ({ email }) => {
  if (!email) {
    return null
  }

  return (
    <div className='group/copy flex items-center gap-1'>
      <EmailLink email={email} size='sm' underline='none' />
      <CopyButton value={email} />
    </div>
  )
}
