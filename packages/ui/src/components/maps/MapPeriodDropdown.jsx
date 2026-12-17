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
import { CalendarRange } from 'lucide-react'

import { MapPeriod } from './map'

export const MapPeriodDropdown = ({ className, value, onChange }) => {
  const { t } = useLocale()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={className}
        render={<Button variant='outline' />}
      >
        <CalendarRange className='size-4' />
        <span className='hidden sm:inline'>{t(`map.period.${value}`)}</span>
        <ChevronIcon className='hidden group-aria-expanded/button:rotate-180 sm:block' />
      </DropdownMenuTrigger>

      <DropdownMenuContent align='end' className='min-w-(--anchor-width)'>
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {Object.values(MapPeriod).map(period => (
            <DropdownMenuRadioItem key={period} value={period}>
              {t(`map.period.${period}`)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
