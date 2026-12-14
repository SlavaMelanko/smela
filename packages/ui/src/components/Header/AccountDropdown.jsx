import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'

import { UserAvatar } from './UserAvatar'

export const AccountDropdown = ({ nickname, status, avatarUrl, menu }) => {
  const { t } = useLocale()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant='ghost'
            size='icon'
            className='rounded-full md:w-auto md:gap-2 md:pr-3 md:pl-1.5'
            aria-label={t('account')}
            title={nickname}
          />
        }
      >
        <UserAvatar nickname={nickname} status={status} avatarUrl={avatarUrl} />
        {nickname && (
          <span className='hidden max-w-28 truncate text-sm font-medium md:inline'>
            {nickname}
          </span>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align='end'>
        {menu.map(({ label, icon, onClick, separatorBefore, danger }) => (
          <div key={label}>
            {separatorBefore && <DropdownMenuSeparator />}
            <DropdownMenuItem
              onClick={onClick}
              variant={danger ? 'destructive' : 'default'}
            >
              {icon}
              <span>{t(label)}</span>
            </DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
