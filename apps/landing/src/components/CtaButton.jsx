import { Button } from '@ui/components/ui'

import { APP_URL } from '@/links'

export const CtaButton = ({ href = APP_URL, variant, children }) => (
  <Button
    variant={variant}
    size='lg'
    className='h-12 px-6 font-bold uppercase'
    render={<a href={href} />}
    nativeButton={false}
  >
    {children}
  </Button>
)
