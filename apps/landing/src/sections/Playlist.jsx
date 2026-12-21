import { Badge, Card, CardContent } from '@ui/components/ui'
import { Play } from 'lucide-react'

import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { Section } from '@/components/Section'

const maps = [
  { name: 'de_dust2' },
  { name: 'de_mirage' },
  { name: 'pool_day', workshop: true },
  { name: 'aim_map', workshop: true }
]

const options = ['Warm-up', '8 or 12 rounds', '3v3 / 4v4 / 5v5', 'Bots']

// Stylized app mockup until real screenshots exist
const PlaylistMockup = () => (
  <Card className='py-0'>
    <CardContent className='flex flex-col gap-6 p-6'>
      <ol className='flex flex-col divide-y divide-border font-mono'>
        {maps.map(({ name, workshop }, index) => (
          <li key={name} className='flex items-center gap-4 py-3'>
            <span className='text-muted-foreground'>
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className='flex-1'>{name}</span>
            {workshop && <Badge variant='outline'>Workshop</Badge>}
          </li>
        ))}
      </ol>
      <div className='flex flex-wrap gap-2'>
        {options.map(option => (
          <Badge key={option} variant='secondary'>
            {option}
          </Badge>
        ))}
      </div>
      <div className='flex size-20 items-center justify-center self-center rounded-full bg-primary text-primary-foreground'>
        <Play className='size-9 fill-current' />
      </div>
    </CardContent>
  </Card>
)

export const Playlist = () => (
  <Section
    id='how-it-works'
    title='Build a map playlist. Press Play.'
    lead='Think of it as a music player for CS2. Add official or Workshop maps, choose the match format, and start your server.'
    className='bg-card/40'
  >
    <div className='grid items-center gap-8 lg:grid-cols-2'>
      <PlaylistMockup />
      <ImagePlaceholder
        note='Short GIF: add maps, pick format, press Play, server starts'
        className='aspect-video'
      />
    </div>
  </Section>
)
