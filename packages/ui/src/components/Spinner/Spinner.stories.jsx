import { Button } from '@ui/components/ui'
import { useState } from 'react'

import { Spinner } from '.'

export default {
  title: 'Components/Spinner',
  component: Spinner,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl']
    },
    text: {
      control: 'text'
    }
  },
  args: {
    size: 'md'
  }
}

export const Default = {
  render: ({ size, text }) => <Spinner size={size} text={text || size} />
}

const DelayedDemo = ({ loadTime }) => {
  const [isLoading, setIsLoading] = useState(false)

  const load = () => {
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), loadTime)
  }

  return (
    <div className='relative flex h-screen flex-col items-center gap-4 p-8'>
      <Button onClick={load} disabled={isLoading}>
        Load ({loadTime}ms)
      </Button>
      <div className='relative h-40 w-full max-w-md rounded-md border'>
        {isLoading ? (
          <Spinner text='Loading' />
        ) : (
          <p className='p-4 text-sm'>Content</p>
        )}
      </div>
    </div>
  )
}

// Loads under 500ms never show the spinner. Slower loads fade it in
export const Delayed = {
  argTypes: {
    loadTime: {
      control: { type: 'range', min: 100, max: 3000, step: 100 }
    }
  },
  args: { loadTime: 300 },
  render: ({ loadTime }) => <DelayedDemo loadTime={loadTime} />
}
