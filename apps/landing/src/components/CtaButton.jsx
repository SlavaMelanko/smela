import { buttonVariants } from '@ui/components/ui/button'
import { cn } from '@ui/lib/utils'

import { APP_URL } from '@/links'

export const CtaButton = ({ href = APP_URL, variant, children }) => (
  <a
    href={href}
    className={cn(
      buttonVariants({ variant, size: 'lg' }),
      'h-12 px-6 font-bold uppercase'
    )}
  >
    {children}
  </a>
)
