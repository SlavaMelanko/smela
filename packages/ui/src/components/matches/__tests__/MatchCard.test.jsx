import { resources } from '@smela/i18n/resources'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@ui/tests'

import { toMatch } from '../match.adapter'
import { MatchCard } from '../MatchCard'
import { matchesPage, winWithBots } from '../matches.mock'

const en = resources.en.translation

const match = toMatch(winWithBots, matchesPage.account_id)

const renderCard = () => {
  renderWithProviders(<MatchCard match={match} />)

  return {
    toggle: screen.getByRole('button', { name: en.match.toggle }),
    statsRow: screen.getByText(en.match.kda)
  }
}

describe('MatchCard', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('expands and collapses team stats on stats row click', async () => {
    const user = userEvent.setup()
    const { toggle, statsRow } = renderCard()

    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(statsRow)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await user.click(statsRow)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('toggles once on chevron click', async () => {
    const user = userEvent.setup()
    const { toggle } = renderCard()

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('keeps team stats collapsed when the click ends a text selection', async () => {
    const user = userEvent.setup()
    const { toggle, statsRow } = renderCard()

    vi.spyOn(window, 'getSelection').mockReturnValue({
      toString: () => '15/2/0'
    })

    await user.click(statsRow)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
})
