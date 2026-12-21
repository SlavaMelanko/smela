import { Card, CardDescription, CardHeader, CardTitle } from '@ui/components/ui'
import { Bug, MessageSquareWarning, TrendingDown, Users } from 'lucide-react'

import { Section } from '@/components/Section'

const problems = [
  {
    icon: TrendingDown,
    title: 'Rating pressure',
    text: 'Every mistake affects your rank.'
  },
  {
    icon: Users,
    title: 'Random teammates',
    text: 'You cannot control who joins your match.'
  },
  {
    icon: MessageSquareWarning,
    title: 'Toxicity',
    text: 'Blame and trash talk replace relaxation.'
  },
  {
    icon: Bug,
    title: 'Cheaters',
    text: 'Third-party software can make matches unfair.'
  }
]

export const Problem = () => (
  <Section title='Matchmaking can turn fun into stress' className='bg-card/40'>
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      {problems.map(({ icon: Icon, title, text }) => (
        <Card key={title} className='p-6'>
          <CardHeader className='flex-col items-start gap-4'>
            <Icon className='size-10 shrink-0 text-primary' />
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
