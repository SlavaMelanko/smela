import { resources } from '@smela/i18n/resources'
import { act, screen } from '@testing-library/react'
import { renderWithProviders } from '@ui/tests'
const en = resources.en.translation

import { SubmitButton } from '../SubmitButton'

describe('SubmitButton', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders children when not loading', () => {
    renderWithProviders(
      <SubmitButton isLoading={false}>Submit Form</SubmitButton>
    )

    expect(screen.getByRole('button', { name: 'Submit Form' })).toBeEnabled()
    expect(screen.queryByText(en.processing)).not.toBeInTheDocument()
  })

  it('disables button right away but keeps children during the delay', () => {
    renderWithProviders(<SubmitButton isLoading>Submit Form</SubmitButton>)

    expect(screen.getByRole('button', { name: 'Submit Form' })).toBeDisabled()
    expect(screen.queryByText(en.processing)).not.toBeInTheDocument()
  })

  it('shows spinner and processing text after the delay', () => {
    const { container } = renderWithProviders(
      <SubmitButton isLoading>Submit Form</SubmitButton>
    )

    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(screen.getByText(en.processing)).toBeInTheDocument()
    expect(container.querySelector('.animate-spin')).toBeInTheDocument()
    expect(screen.queryByText('Submit Form')).not.toBeInTheDocument()
  })
})
