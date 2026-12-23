import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@ui/tests'

import { MapPlays } from '../MapPlays'

const play = day => ({
  matchId: `m${day}`,
  playedAt: `2026-12-0${day}T12:00:00Z`
})

const plays = [5, 4, 3, 2, 1].map(play)

describe('MapPlays', () => {
  it('lists every play date on hover', async () => {
    const user = userEvent.setup()

    renderWithProviders(<MapPlays plays={plays} onOpenMatch={vi.fn()} />)

    await user.hover(screen.getByText('5 matches'))

    expect(await screen.findAllByRole('listitem')).toHaveLength(5)
  })

  it('opens the match of the clicked date and closes the list', async () => {
    const user = userEvent.setup()
    const openMatch = vi.fn()

    renderWithProviders(<MapPlays plays={plays} onOpenMatch={openMatch} />)

    await user.click(screen.getByText('5 matches'))
    await user.click(
      await screen.findByRole('button', {
        name: 'Show match stats, 12/04/2026'
      })
    )

    expect(openMatch).toHaveBeenCalledExactlyOnceWith('m4')
    await waitFor(() =>
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    )
  })

  it('shows only the date for a legacy play', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <MapPlays plays={[{ ...play(1), matchId: null }]} onOpenMatch={vi.fn()} />
    )

    await user.click(screen.getByText('1 match'))

    expect(await screen.findByRole('listitem')).toHaveTextContent('12/01/2026')
    expect(
      screen.queryByRole('button', { name: /show match stats/i })
    ).not.toBeInTheDocument()
  })

  it('adds the time only to matches of the same day', async () => {
    const user = userEvent.setup()
    const evening = { matchId: 'm6', playedAt: '2026-12-05T13:30:00Z' }

    renderWithProviders(
      <MapPlays plays={[evening, play(5), play(4)]} onOpenMatch={vi.fn()} />
    )

    await user.click(screen.getByText('3 matches'))

    const [first, second, third] = (
      await screen.findAllByRole('button', { name: /show match stats/i })
    ).map(button => button.getAttribute('aria-label'))

    expect(first).toMatch(/12\/05\/2026, \d{1,2}:30/)
    expect(second).toMatch(/12\/05\/2026, \d{1,2}:00/)
    expect(third).toBe('Show match stats, 12/04/2026')
  })

  it('has no list without plays', () => {
    renderWithProviders(<MapPlays plays={[]} />)

    expect(screen.getByText('0 matches')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
