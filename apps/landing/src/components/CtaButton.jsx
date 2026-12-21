import { Button } from '@ui/components/ui'

const APP_URL = 'https://app.smela.me'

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
