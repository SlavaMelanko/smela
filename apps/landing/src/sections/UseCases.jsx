import { Check } from 'lucide-react'

import { Section } from '@/components/Section'

const useCases = [
  'Friday night with friends',
  'Office team building',
  'LAN parties',
  'Workshop-map evenings',
  'Small tournaments'
]

export const UseCases = () => (
  <Section id='use-cases' title='Built for your group'>
    <ul className='grid gap-4 text-lg sm:grid-cols-2 lg:grid-cols-3'>
      {useCases.map(useCase => (
        <li key={useCase} className='flex items-center gap-3'>
          <Check className='size-5 shrink-0 text-primary' />
          {useCase}
        </li>
      ))}
    </ul>
  </Section>
)
