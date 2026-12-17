import { resources } from '@smela/i18n/resources'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@ui/tests'

import { toMatch } from '../adapter'
import { MatchCardView } from '../match'
import { MatchCard } from '../MatchCard'
import { OWNER_STEAM_ID, winWithBots } from '../matches.mock'

const en = resources.en.translation

const renderCard = (viewerSteamId = OWNER_STEAM_ID) => {
  renderWithProviders(<MatchCard match={toMatch(winWithBots, viewerSteamId)} />)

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

  it('shows a dash for personal stats when the viewer is not in the match', () => {
    renderCard(null)

    expect(screen.getAllByText('-')).toHaveLength(3)
    expect(screen.queryByText('15/2/0')).not.toBeInTheDocument()
  })

  it('shows only the header with a toggle in the minimal view', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <MatchCard
        match={toMatch(winWithBots, null)}
        view={MatchCardView.Minimal}
      />
    )

    expect(screen.queryByText(en.match.kda)).not.toBeInTheDocument()

    const toggle = screen.getByRole('button', { name: en.match.toggle })

    await user.click(screen.getByText('3-2'))

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('always shows team stats without a toggle in the team view', () => {
    renderWithProviders(
      <MatchCard
        match={toMatch(winWithBots, OWNER_STEAM_ID)}
        view={MatchCardView.Team}
      />
    )

    expect(screen.getByText(en.match.kda)).toBeInTheDocument()
    expect(screen.getAllByText(en.match.player).length).toBeGreaterThan(0)
    expect(
      screen.queryByRole('button', { name: en.match.toggle })
    ).not.toBeInTheDocument()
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
