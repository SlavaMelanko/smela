import { resources } from '@smela/i18n/resources'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@ui/tests'

import { MapPlays } from '../MapPlays'

const en = resources.en.translation

const playedAt = day => `2026-12-${String(day).padStart(2, '0')}T20:00:00Z`

describe('MapPlays', () => {
  it('shows the 3 latest play dates on hover and counts the rest', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <MapPlays playedAt={[7, 6, 5, 4, 3, 2, 1].map(playedAt)} />
    )

    await user.hover(
      screen.getByText(en.map.matches_other.replace('{{count}}', 7))
    )

    expect(await screen.findAllByRole('listitem')).toHaveLength(3)
    expect(
      screen.getByText(en.map.morePlays.replace('{{count}}', 4))
    ).toBeInTheDocument()
  })

  it('has no tooltip without plays', async () => {
    const user = userEvent.setup()

    renderWithProviders(<MapPlays playedAt={[]} />)

    await user.hover(
      screen.getByText(en.map.matches_other.replace('{{count}}', 0))
    )

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })
})
