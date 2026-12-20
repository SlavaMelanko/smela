import { Card } from '@ui/components/ui'

import { ExternalLink } from '../matches/ExternalLink'
import { mapAbbr } from '../matches/match'
import { MapImages } from './MapImages'
import { MapPlays } from './MapPlays'
import { MapRating } from './MapRating'

const MapCover = ({ map }) => {
  if (map.imageUrls.length > 1) {
    return <MapImages imageUrls={map.imageUrls} />
  }

  if (map.imageUrls.length === 1) {
    return (
      <img
        src={map.imageUrls[0]}
        alt=''
        className='size-full object-cover transition-transform duration-300 ease-out motion-safe:group-hover/card:scale-105'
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

export const MapCard = ({ map }) => (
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
        playedAt={map.playedAt}
        className='shrink-0 text-sm text-muted-foreground'
      />
    </div>
  </Card>
)
