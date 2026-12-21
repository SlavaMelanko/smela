import { screen } from '@testing-library/react'
import { renderWithProviders } from '@ui/tests'

import { TermsAndPrivacyPrompt } from '..'

describe('TermsAndPrivacyPrompt', () => {
  it('renders one sentence with terms and privacy links', () => {
    const { container } = renderWithProviders(<TermsAndPrivacyPrompt />)

    expect(container.querySelector('p')).toHaveTextContent(
      'By creating an account, you agree with our Terms and Privacy Policy.'
    )

    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute(
      'href',
      '/terms'
    )

    expect(
      screen.getByRole('link', { name: 'Privacy Policy' })
    ).toHaveAttribute('href', '/privacy')
  })

  it('applies default size class', () => {
    const { container } = renderWithProviders(<TermsAndPrivacyPrompt />)

    expect(container.querySelector('p')).toHaveClass('text-sm')
  })

  it.each([
    ['xs', 'text-xs'],
    ['sm', 'text-sm'],
    ['default', 'text-base'],
    ['lg', 'text-lg']
  ])('applies %s size variant', (size, expectedClass) => {
    const { container } = renderWithProviders(
      <TermsAndPrivacyPrompt size={size} />
    )

    expect(container.querySelector('p')).toHaveClass(expectedClass)
  })
})
