import { resources } from '@smela/i18n/resources'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mapsResponse } from '@ui/components/maps/maps.mock'
import { MapPeriod, MapSort } from '@ui/lib/types'
import { teamApi } from '@ui/services/backend'
import { renderWithProviders } from '@ui/tests'

import { TeamLegacyMapsSection, TeamMapsSection } from '../TeamMapsSection'

const en = resources.en.translation

vi.mock('@ui/services/backend', () => ({
  teamApi: {
    getLegacyMaps: vi.fn(),
    getMaps: vi.fn(),
    refreshLegacyMaps: vi.fn(),
    refreshMaps: vi.fn()
  }
}))

const filter = { period: MapPeriod.All, sort: MapSort.Recent }

const renderSection = (Section = TeamMapsSection) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <Section teamId='team-1' filter={filter} />
    </QueryClientProvider>
  )
}

describe('TeamMapsSection', () => {
  it('shows one card per map in the order the API sends', async () => {
    teamApi.getMaps.mockResolvedValue(mapsResponse)
    renderSection()

    expect(await screen.findByText('Inferno (Mirror)')).toBeInTheDocument()
    expect(teamApi.getMaps).toHaveBeenCalledWith('team-1', filter)
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent)
    ).toEqual([
      expect.stringContaining('Basalt'),
      expect.stringContaining('Thera'),
      expect.stringContaining('Dust2'),
      expect.stringContaining('Inferno (Mirror)'),
      expect.stringContaining('de_concrete [CS2]'),
      expect.stringContaining('Nukesunset')
    ])

    expect(teamApi.refreshMaps).not.toHaveBeenCalled()
  })

  it('shows how many times the team played each map', async () => {
    teamApi.getMaps.mockResolvedValue(mapsResponse)
    renderSection()

    // Basalt is the only map played 5 times
    expect(
      await screen.findByText(en.map.matches_other.replace('{{count}}', 5))
    ).toBeInTheDocument()
  })

  it('syncs a stale list with Steam, then shows the fresh one', async () => {
    teamApi.getMaps
      .mockResolvedValueOnce({ ...mapsResponse, stale: true })
      .mockResolvedValue(mapsResponse)

    teamApi.refreshMaps.mockResolvedValue({ refreshed: 2 })
    renderSection()

    await waitFor(() => expect(teamApi.getMaps).toHaveBeenCalledTimes(2))
    expect(teamApi.refreshMaps).toHaveBeenCalledExactlyOnceWith('team-1')
  })

  it('keeps the cached list when the sync changes nothing', async () => {
    teamApi.getMaps.mockResolvedValue({ ...mapsResponse, stale: true })
    teamApi.refreshMaps.mockResolvedValue({ refreshed: 0 })
    renderSection()

    await waitFor(() => expect(teamApi.refreshMaps).toHaveBeenCalledOnce())
    expect(teamApi.getMaps).toHaveBeenCalledOnce()
  })

  it('shows skeletons while the maps load', async () => {
    teamApi.getMaps.mockReturnValue(new Promise(() => {}))
    renderSection()

    expect(
      await screen.findByRole('list', { name: en.loading })
    ).toBeInTheDocument()
  })

  it('shows the empty state when no map matches', async () => {
    teamApi.getMaps.mockResolvedValue({ maps: [], stale: false })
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
  it('shows the legacy maps with our own rating', async () => {
    teamApi.getLegacyMaps.mockResolvedValue({
      maps: [
        {
          name: 'Basalt',
          workshopId: '3329258290',
          title: 'Basalt',
          imageUrls: [],
          rating: 5,
          plays: [{ matchId: null, playedAt: '2026-12-05T13:51:34.686Z' }]
        }
      ],
      stale: false
    })

    renderSection(TeamLegacyMapsSection)

    expect(await screen.findByText('Basalt')).toBeInTheDocument()
    expect(teamApi.getLegacyMaps).toHaveBeenCalledWith('team-1', filter)
    expect(
      screen.getByText(en.map.rating.replace('{{count}}', 5))
    ).toBeInTheDocument()

    expect(teamApi.getMaps).not.toHaveBeenCalled()
  })
})
