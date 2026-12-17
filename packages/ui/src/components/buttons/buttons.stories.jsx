import { useState } from 'react'

import { SubmitButton } from '../form'
import { AddButton } from './AddButton'
import { BackButton } from './BackButton'
import { InviteButton } from './InviteButton'

const withContainer = Story => (
  <div className='flex items-center gap-4 p-6'>
    <Story />
  </div>
)

export default {
  title: 'Components/Buttons',
  decorators: [withContainer],
  parameters: { layout: 'centered' }
}

export const Add = {
  render: () => (
    <>
      <AddButton label='Add Member' onClick={() => {}} />
      <AddButton
        label='Add Admin'
        onClick={() => {}}
        hideTextOnMobile={false}
      />
    </>
  )
}

export const Invite = {
  render: () => (
    <>
      <InviteButton label='Invite Member' onClick={() => {}} />
      <InviteButton
        label='Invite Admin'
        onClick={() => {}}
        hideTextOnMobile={false}
      />
    </>
  )
}

export const Back = {
  render: () => <BackButton />
}

const SubmitDemo = ({ loadTime }) => {
  const [isLoading, setIsLoading] = useState(false)

  const submit = event => {
    event.preventDefault()
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), loadTime)
  }

  return (
    <form onSubmit={submit}>
      <SubmitButton isLoading={isLoading}>Save ({loadTime}ms)</SubmitButton>
    </form>
  )
}

// Submits under 500ms only disable the button. Slower ones show the spinner
export const Submit = {
  argTypes: {
    loadTime: {
      control: { type: 'range', min: 100, max: 3000, step: 100 }
    }
  },
  args: { loadTime: 300 },
  render: ({ loadTime }) => <SubmitDemo loadTime={loadTime} />
}
