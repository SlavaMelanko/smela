import { FormField, FormReadOnly, FormRow } from '@ui/components/form'
import {
  CopyIdMenuItem,
  PageHeaderMenu
} from '@ui/components/PageHeader/PageHeaderMenu'
import {
  Avatar,
  AvatarImage,
  Card,
  DropdownMenuItem,
  DropdownMenuSeparator
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { ExternalLink, RefreshCw, Unlink } from 'lucide-react'

export const SteamAccountCard = ({
  steam,
  onSync,
  onDisconnect,
  isDisconnecting
}) => {
  const { t, formatDate } = useLocale()

  return (
    <Card>
      <div className='flex items-center gap-4 pb-6'>
        <Avatar className='size-[72px]'>
          <AvatarImage
            src={steam.avatarUrl}
            alt={steam.personaName}
            className='rounded-full'
          />
        </Avatar>
        <div className='flex min-w-0 flex-1 flex-col gap-1'>
          <h2 className='truncate text-2xl font-semibold leading-8'>
            {steam.personaName}
          </h2>
          <a
            href={steam.profileUrl}
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex items-center gap-1 self-start text-sm text-muted-foreground underline'
          >
            {t('steam.profile')}
            <ExternalLink className='size-3.5' />
          </a>
        </div>
        <PageHeaderMenu>
          <CopyIdMenuItem id={steam.steamId} label={t('steam.copyId')} />
          <DropdownMenuItem onClick={onSync}>
            <RefreshCw />
            {t('steam.sync')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant='destructive'
            disabled={isDisconnecting}
            onClick={onDisconnect}
          >
            <Unlink />
            {t('steam.disconnect.title')}
          </DropdownMenuItem>
        </PageHeaderMenu>
      </div>
      <FormRow forceColumns>
        <FormField label={t('steam.accountCreatedAt')} optional>
          <FormReadOnly>
            {steam.accountCreatedAt ? formatDate(steam.accountCreatedAt) : '-'}
          </FormReadOnly>
        </FormField>
        <FormField label={t('steam.connectedAt')} optional>
          <FormReadOnly>{formatDate(steam.connectedAt)}</FormReadOnly>
        </FormField>
      </FormRow>
    </Card>
  )
}
