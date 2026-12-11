import { FormField, FormReadOnly, FormRow } from '@ui/components/form'
import {
  PageHeader,
  PageHeaderContent,
  PageHeaderGroup,
  PageHeaderTitle,
  PageHeaderWebsite
} from '@ui/components/PageHeader/PageHeader'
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
import { RefreshCw, Unlink } from 'lucide-react'

// Sync and disconnect belong to the owner, so without handlers only copy stays.
// With readOnly they stay visible but disabled
export const SteamAccountCard = ({
  steam,
  readOnly = false,
  onSync,
  isSyncing,
  onDisconnect,
  isDisconnecting
}) => {
  const { t, formatDate } = useLocale()

  return (
    <Card>
      <div className='pb-6'>
        <PageHeader>
          <PageHeaderGroup>
            <Avatar className='size-14 shrink-0'>
              <AvatarImage
                src={steam.avatarUrl}
                alt={steam.personaName}
                className='rounded-full'
              />
            </Avatar>
            <PageHeaderContent>
              <PageHeaderTitle>{steam.personaName}</PageHeaderTitle>
              <PageHeaderWebsite url={steam.profileUrl} />
            </PageHeaderContent>
          </PageHeaderGroup>
          <PageHeaderMenu>
            <CopyIdMenuItem id={steam.steamId} label={t('steam.copyId')} />
            {(onSync || readOnly) && (
              <DropdownMenuItem
                disabled={readOnly || isSyncing}
                onClick={onSync}
              >
                <RefreshCw />
                {t('steam.sync')}
              </DropdownMenuItem>
            )}
            {(onDisconnect || readOnly) && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant='destructive'
                  disabled={readOnly || isDisconnecting}
                  onClick={onDisconnect}
                >
                  <Unlink />
                  {t('steam.disconnect.title')}
                </DropdownMenuItem>
              </>
            )}
          </PageHeaderMenu>
        </PageHeader>
      </div>
      <FormRow forceColumns>
        <FormField label={t('createdAt')} optional>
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
