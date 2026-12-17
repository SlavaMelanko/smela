import { Button } from '@ui/components/ui'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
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

const DelayedDemo = ({ loadTime, withMinDuration = false }) => {
  const [isLoading, setIsLoading] = useState(false)
  const showSpinner = useSpinDelay(isLoading)
  const isSpinnerMounted = isLoading || (withMinDuration && showSpinner)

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
        {isSpinnerMounted ? (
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

// Same as Delayed, plus useSpinDelay keeps a shown spinner for at least 200ms.
// Try 600ms: the spinner stays until about 700ms instead of blinking
export const MinDuration = {
  argTypes: Delayed.argTypes,
  args: { loadTime: 600 },
  render: ({ loadTime }) => <DelayedDemo loadTime={loadTime} withMinDuration />
}
