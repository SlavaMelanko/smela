import { ChevronIcon } from '@ui/components/icons'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@ui/components/ui'

export const OptionsDropdown = ({
  className,
  icon: Icon,
  label,
  options,
  value,
  onChange
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger
      className={className}
      render={<Button variant='outline' />}
    >
      <Icon className='size-4' />
      <span className='hidden sm:inline'>{label}</span>
      <ChevronIcon className='hidden group-aria-expanded/button:rotate-180 sm:block' />
    </DropdownMenuTrigger>

    <DropdownMenuContent align='end' className='min-w-(--anchor-width)'>
      <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
        {options.map(option => (
          <DropdownMenuRadioItem key={option.value} value={option.value}>
            {option.label}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
)
