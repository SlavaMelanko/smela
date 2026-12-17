import { ChevronIcon } from '@ui/components/icons'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { SlidersVertical } from 'lucide-react'

import { MatchCardView } from './match'

export const MatchCardViewDropdown = ({ className, value, onChange }) => {
  const { t } = useLocale()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={className}
        render={<Button variant='outline' />}
      >
        <SlidersVertical className='size-4' />
        <span className='hidden sm:inline'>{t('match.view.label')}</span>
        <ChevronIcon className='hidden group-aria-expanded/button:rotate-180 sm:block' />
      </DropdownMenuTrigger>

      <DropdownMenuContent align='end' className='min-w-(--anchor-width)'>
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {Object.values(MatchCardView).map(view => (
            <DropdownMenuRadioItem key={view} value={view}>
              {t(`match.view.${view}`)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
