import { DismissButton } from '@ui/components/buttons'
import { SteamIcon } from '@ui/components/icons'
import {
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@ui/components/ui'
import { useLocale } from '@ui/hooks/useLocale'
import { Link2 } from 'lucide-react'

export const SteamConnectCard = ({ isPending, onConnect, onDismiss }) => {
  const { t } = useLocale()

  return (
    <Card>
      <CardHeader className='justify-start'>
        <SteamIcon className='size-14 shrink-0' />
        <div className='flex flex-col gap-1'>
          <CardTitle className='text-2xl leading-8'>
            {t('steam.notConnected')}
          </CardTitle>
          <CardDescription className='mt-0 text-sm'>
            {t('steam.description')}
          </CardDescription>
        </div>
        {onDismiss && (
          <DismissButton className='ml-auto self-start' onClick={onDismiss} />
        )}
      </CardHeader>
      <CardFooter>
        <Button className='w-full' onClick={onConnect} disabled={isPending}>
          <Link2 />
          {t('steam.connect')}
        </Button>
      </CardFooter>
    </Card>
  )
}
