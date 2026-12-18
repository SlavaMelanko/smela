import { resources } from '@smela/i18n/resources'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  mapsResponse,
  workshopMapsResponse
} from '@ui/components/maps/maps.mock'
import { teamApi } from '@ui/services/backend'
import { renderWithProviders } from '@ui/tests'

import { TeamLegacyMapsSection, TeamMapsSection } from '../TeamMapsSection'

const en = resources.en.translation

vi.mock('@ui/services/backend', () => ({
  teamApi: {
    getLegacyMaps: vi.fn(),
    getLegacyWorkshopMaps: vi.fn(),
    getMaps: vi.fn(),
    getWorkshopMaps: vi.fn()
  }
}))

const renderSection = (Section = TeamMapsSection) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <Section teamId='team-1' />
    </QueryClientProvider>
  )
}

describe('TeamMapsSection', () => {
  beforeEach(() => {
    teamApi.getWorkshopMaps.mockResolvedValue(workshopMapsResponse)
  })

  it('shows one card per map, newest first, with workshop titles', async () => {
    teamApi.getMaps.mockResolvedValue(mapsResponse)
    renderSection()

    // Workshop titles arrive after the maps, which show id-based names first
    expect(await screen.findByText('Inferno (Mirror)')).toBeInTheDocument()
    expect(teamApi.getMaps).toHaveBeenCalledWith('team-1')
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

  it('shows how many times the team played each map', async () => {
    teamApi.getMaps.mockResolvedValue(mapsResponse)
    renderSection()

    // Basalt is the only map played 5 times
    expect(
      await screen.findByText(en.map.matches_other.replace('{{count}}', 5))
    ).toBeInTheDocument()
  })

  it('keeps id-based names when workshop details fail', async () => {
    teamApi.getMaps.mockResolvedValue(mapsResponse)
    teamApi.getWorkshopMaps.mockRejectedValue(new Error('Steam down'))
    renderSection()

    expect(await screen.findByText('Thera')).toBeInTheDocument()
    expect(screen.getByText('Mirror De Inferno')).toBeInTheDocument()
    expect(screen.getByText('Nukesunset')).toBeInTheDocument()
  })

  it('shows skeletons while the maps load', async () => {
    teamApi.getMaps.mockReturnValue(new Promise(() => {}))
    renderSection()

    expect(
      await screen.findByRole('list', { name: en.loading })
    ).toBeInTheDocument()
  })

  it('shows the empty state when the team has no maps', async () => {
    teamApi.getMaps.mockResolvedValue({ maps: [] })
    renderSection()

    expect(await screen.findByText(en.map.empty)).toBeInTheDocument()
  })

  it('shows an error and retries the maps', async () => {
    const user = userEvent.setup()

    teamApi.getMaps.mockRejectedValueOnce(new Error('boom'))
    renderSection()

    await user.click(await screen.findByRole('button', { name: en.tryAgain }))

    expect(teamApi.getMaps).toHaveBeenCalledTimes(2)
  })
})

describe('TeamLegacyMapsSection', () => {
  const legacyMapsResponse = {
    maps: [
      {
        name: 'Basalt',
        workshopId: '3329258290',
        rating: 5,
        plays: [{ matchId: null, playedAt: '2026-12-05T13:51:34.686Z' }]
      }
    ]
  }

  it('shows the legacy maps with our own rating', async () => {
    teamApi.getLegacyMaps.mockResolvedValue(legacyMapsResponse)
    teamApi.getLegacyWorkshopMaps.mockResolvedValue({
      maps: { 3329258290: { title: 'Basalt', imageUrl: null, rating: null } }
    })

    renderSection(TeamLegacyMapsSection)

    expect(await screen.findByText('Basalt')).toBeInTheDocument()
    expect(teamApi.getLegacyMaps).toHaveBeenCalledWith('team-1')
    expect(
      screen.getByText(en.map.rating.replace('{{count}}', 5))
    ).toBeInTheDocument()

    expect(teamApi.getMaps).not.toHaveBeenCalled()
  })
})
