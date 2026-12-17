import { resources } from '@smela/i18n/resources'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mapsFeed, workshopMapsResponse } from '@ui/components/maps/maps.mock'
import { teamApi } from '@ui/services/backend'
import { renderWithProviders } from '@ui/tests'

import { TeamMapsSection } from '../TeamMapsSection'

const en = resources.en.translation

vi.mock('@ui/services/backend', () => ({
  teamApi: {
    getMatches: vi.fn(),
    getMatchMaps: vi.fn()
  }
}))

const renderSection = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <TeamMapsSection teamId='team-1' />
    </QueryClientProvider>
  )
}

describe('TeamMapsSection', () => {
  beforeEach(() => {
    teamApi.getMatchMaps.mockResolvedValue(workshopMapsResponse)
  })

  it('shows one card per map, newest first, with workshop titles', async () => {
    teamApi.getMatches.mockResolvedValue(mapsFeed)
    renderSection()

    // Workshop titles arrive after the feed, which shows id-based names first
    expect(await screen.findByText('Inferno (Mirror)')).toBeInTheDocument()
    expect(teamApi.getMatches).toHaveBeenCalledWith('team-1')
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent)
    ).toEqual([
      expect.stringContaining('Basalt'),
      expect.stringContaining('Thera'),
      expect.stringContaining('Dust2'),
      expect.stringContaining('Inferno (Mirror)'),
      expect.stringContaining('de_concrete [CS2]'),
      expect.stringContaining('Nuke Sunset')
    ])
  })

  it('keeps id-based names when workshop details fail', async () => {
    teamApi.getMatches.mockResolvedValue(mapsFeed)
    teamApi.getMatchMaps.mockRejectedValue(new Error('Steam down'))
    renderSection()

    expect(await screen.findByText('Thera')).toBeInTheDocument()
    expect(screen.getByText('Mirror De Inferno')).toBeInTheDocument()
  })

  it('shows skeletons while the feed loads', async () => {
    teamApi.getMatches.mockReturnValue(new Promise(() => {}))
    renderSection()

    expect(
      await screen.findByRole('list', { name: en.loading })
    ).toBeInTheDocument()
  })

  it('shows the empty state when the team has no matches', async () => {
    teamApi.getMatches.mockResolvedValue({ matches: [] })
    renderSection()

    expect(await screen.findByText(en.map.empty)).toBeInTheDocument()
  })

  it('shows an error and retries the feed', async () => {
    const user = userEvent.setup()

    teamApi.getMatches.mockRejectedValueOnce(new Error('boom'))
    renderSection()

    await user.click(await screen.findByRole('button', { name: en.tryAgain }))

    expect(teamApi.getMatches).toHaveBeenCalledTimes(2)
  })
})
