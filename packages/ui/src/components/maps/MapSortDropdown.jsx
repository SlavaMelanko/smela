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
import { ArrowDownWideNarrow } from 'lucide-react'

import { MapSort } from './map'

export const MapSortDropdown = ({ className, value, onChange }) => {
  const { t } = useLocale()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={className}
        render={<Button variant='outline' />}
      >
        <ArrowDownWideNarrow className='size-4' />
        <span className='hidden sm:inline'>{t(`map.sort.${value}`)}</span>
        <ChevronIcon className='hidden group-aria-expanded/button:rotate-180 sm:block' />
      </DropdownMenuTrigger>

      <DropdownMenuContent align='end' className='min-w-(--anchor-width)'>
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {Object.values(MapSort).map(sort => (
            <DropdownMenuRadioItem key={sort} value={sort}>
              {t(`map.sort.${sort}`)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
