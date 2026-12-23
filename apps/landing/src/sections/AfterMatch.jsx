import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '@ui/components/ui'

import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { Section } from '@/components/Section'

const players = [
  { name: 'Slava', kills: 47, kd: '1.52' },
  { name: 'Alex', kills: 39, kd: '1.11' },
  { name: 'Max', kills: 34, kd: '0.92' }
]

const highlights = ['Match history', 'Friend leaderboards', 'Monthly records']

const MatchResult = () => (
  <Card>
    <CardHeader>
      <CardTitle className='flex w-full items-baseline justify-between font-mono text-xl'>
        <span>de_dust2</span>
        <span className='text-3xl font-black text-primary'>13 : 9</span>
      </CardTitle>
    </CardHeader>
    <CardContent>
      <ul className='flex flex-col divide-y divide-border'>
        {players.map(({ name, kills, kd }) => (
          <li key={name} className='flex justify-between py-3'>
            <span className='font-semibold'>{name}</span>
            <span className='text-muted-foreground'>
              {kills} kills · {kd} K/D
            </span>
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>
)

export const AfterMatch = () => (
  <Section
    id='match-history'
    title='Every match remembered. Always online.'
    className='bg-card/40'
  >
    <div className='grid items-center gap-8 lg:grid-cols-2'>
      <MatchResult />
      <ImagePlaceholder
        note='Friend leaderboard screenshot with monthly records'
        className='aspect-video'
      />
    </div>
    <div className='flex flex-wrap gap-3'>
      {highlights.map(highlight => (
        <Badge key={highlight} className='h-8 px-4 text-sm'>
          {highlight}
        </Badge>
      ))}
    </div>
  </Section>
)
