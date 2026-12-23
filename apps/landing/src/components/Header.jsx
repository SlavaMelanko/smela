import { LogoMark } from '@ui/components/icons/LogoMark'
import { Button } from '@ui/components/ui'

import { LOGIN_URL } from '@/links'

const navItems = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#hosting', label: 'Hosting' },
  { href: '#match-history', label: 'Match history' },
  { href: '#use-cases', label: 'Use cases' }
]

export const Header = () => (
  <header className='sticky top-0 z-20 bg-background/90 px-6 backdrop-blur-sm'>
    <div className='mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 md:h-20'>
      <a href='#top' aria-label='smela, back to top'>
        {/* The logo has built-in side space, so pull it to the content edge */}
        <LogoMark aria-hidden='true' className='-ml-3.5' />
      </a>
      <nav aria-label='Main' className='hidden gap-8 md:flex'>
        {navItems.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            className='text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
          >
            {label}
          </a>
        ))}
      </nav>
      <Button
        variant='outline'
        render={<a href={LOGIN_URL} />}
        nativeButton={false}
      >
        Log in
      </Button>
    </div>
  </header>
)
