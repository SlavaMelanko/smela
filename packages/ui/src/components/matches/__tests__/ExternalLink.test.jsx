import { render, screen } from '@testing-library/react'
import { LocaleProvider } from '@ui/contexts/LocaleContext'
import i18n from 'i18next'

import { ExternalLink } from '../ExternalLink'

describe('ExternalLink', () => {
  it('works outside the router, as in a dialog', () => {
    render(
      <LocaleProvider i18n={i18n}>
        <ExternalLink url='https://steamcommunity.com/'>Basalt</ExternalLink>
      </LocaleProvider>
    )

    const link = screen.getByRole('link', { name: /basalt/i })

    expect(link).toHaveAttribute('href', 'https://steamcommunity.com/')
    expect(link).toHaveAttribute('target', '_blank')
  })
})
