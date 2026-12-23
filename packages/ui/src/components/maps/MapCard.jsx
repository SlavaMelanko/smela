import { Card } from '@ui/components/ui'
import { useState } from 'react'

import { ExternalLink } from '../matches/ExternalLink'
import { mapAbbr } from '../matches/match'
import { MapImages } from './MapImages'
import { MapPlays } from './MapPlays'
import { MapRating } from './MapRating'

// Images that fail to load are left out, as if the map never had them
const MapCover = ({ map }) => {
  const [failedUrls, setFailedUrls] = useState([])
  const imageUrls = map.imageUrls.filter(url => !failedUrls.includes(url))

  const dropImage = url => setFailedUrls(prev => [...prev, url])

  if (imageUrls.length > 1) {
    return <MapImages imageUrls={imageUrls} onImageError={dropImage} />
  }

  if (imageUrls.length === 1) {
    const [url] = imageUrls

    return (
      <img
        src={url}
        alt=''
        onError={() => dropImage(url)}
        className='size-full object-cover'
      />
    )
  }

  return (
    <div
      aria-hidden
      className='flex size-full items-center justify-center bg-muted text-3xl font-semibold text-muted-foreground'
    >
      {mapAbbr(map)}
    </div>
  )
}

export const MapCard = ({ map, onOpenMatch }) => (
  <Card className='gap-0 p-0'>
    <div className='relative aspect-video overflow-hidden'>
      <MapCover map={map} />
      <MapRating
        rating={map.rating}
        className='absolute right-3 bottom-3 drop-shadow-[0_1px_2px_rgb(0_0_0/0.8)]'
      />
    </div>
    <div className='flex items-baseline justify-between gap-3 p-4'>
      <ExternalLink
        url={map.url}
        className='min-w-0 truncate text-xl font-semibold'
      >
        {map.name || map.id}
      </ExternalLink>
      <MapPlays
        plays={map.plays}
        onOpenMatch={onOpenMatch}
        className='shrink-0 text-sm text-muted-foreground'
      />
    </div>
  </Card>
)
