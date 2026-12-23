import {
  Badge,
  Card,
  CardDescription,
  CardHeader,
  CardTitle
} from '@ui/components/ui'
import { Cloud, Monitor, Network } from 'lucide-react'

import { Section } from '@/components/Section'

const hostingOptions = [
  {
    icon: Monitor,
    title: 'Your PC',
    text: 'Public IP available',
    price: 'Free'
  },
  {
    icon: Network,
    title: 'Local network',
    text: 'Office or LAN party',
    price: 'Free'
  },
  {
    icon: Cloud,
    title: 'Our cloud',
    text: 'Friends in different cities',
    price: 'Paid'
  }
]

export const Hosting = () => (
  <Section
    id='hosting'
    title='Host it your way'
    lead='Use your own infrastructure when possible. Rent temporary hosting only when you need it.'
  >
    <div className='grid gap-4 md:grid-cols-3'>
      {hostingOptions.map(({ icon: Icon, title, text, price }) => (
        <Card key={title} className='p-6'>
          <CardHeader className='flex-col items-stretch gap-4'>
            <div className='flex items-center justify-between'>
              <Icon className='size-10 shrink-0 text-primary' />
              <Badge variant={price === 'Free' ? 'secondary' : 'default'}>
                {price}
              </Badge>
            </div>
            <CardTitle className='text-2xl font-bold uppercase'>
              {title}
            </CardTitle>
            <CardDescription className='mt-0'>{text}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  </Section>
)
