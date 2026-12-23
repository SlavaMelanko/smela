import { resources } from '@smela/i18n/resources'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mapsResponse } from '@ui/components/maps/maps.mock'
import { winWithBots } from '@ui/components/matches/matches.mock'
import { ModalProvider } from '@ui/contexts/ModalContext'
import { MapPeriod, MapSort } from '@ui/lib/types'
import { teamApi, userApi } from '@ui/services/backend'
import { renderWithProviders } from '@ui/tests'
import { useState } from 'react'

import { TeamLegacyMapsSection, TeamMapsSection } from '../TeamMapsSection'

const en = resources.en.translation

vi.mock('@ui/services/backend', () => ({
  teamApi: {
    getLegacyMaps: vi.fn(),
    getMaps: vi.fn(),
    getMatch: vi.fn(),
    getMatchAvatars: vi.fn(),
    refreshLegacyMaps: vi.fn(),
    refreshMaps: vi.fn()
  },
  userApi: { getSteam: vi.fn() }
}))

const filter = { period: MapPeriod.All, sort: MapSort.Recent }

const renderSection = (Section = TeamMapsSection, sectionFilter = filter) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <ModalProvider>
        <Section teamId='team-1' filter={sectionFilter} />
      </ModalProvider>
    </QueryClientProvider>
  )
}

// Switching team keeps the page mounted, as the team switcher does
const TeamSwitcher = () => {
  const [teamId, setTeamId] = useState('team-1')

  return (
    <>
      <button type='button' onClick={() => setTeamId('team-2')}>
        Switch team
      </button>
      <TeamMapsSection teamId={teamId} filter={filter} />
    </>
  )
}

// Changing the search keeps the previous list as placeholder data
const SearchSwitcher = () => {
  const [search, setSearch] = useState('zzz')

  return (
    <>
      <button type='button' onClick={() => setSearch('dust')}>
        Search dust
      </button>
      <TeamMapsSection teamId='team-1' filter={{ ...filter, search }} />
    </>
  )
}

const renderTeamSwitcher = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <ModalProvider>
        <TeamSwitcher />
      </ModalProvider>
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

  it('never shows the previous team maps for another team', async () => {
    const user = userEvent.setup()

    teamApi.getMaps.mockImplementation(async teamId =>
      teamId === 'team-1' ? mapsResponse : new Promise(() => {})
    )

    renderTeamSwitcher()

    expect(await screen.findByText('Basalt')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Switch team' }))

    expect(
      await screen.findByRole('list', { name: en.loading })
    ).toBeInTheDocument()

    expect(screen.queryByText('Basalt')).not.toBeInTheDocument()
  })

  it('syncs a stale list again after a team switch', async () => {
    const user = userEvent.setup()

    teamApi.getMaps.mockResolvedValue({ ...mapsResponse, stale: true })
    teamApi.refreshMaps.mockResolvedValue({ refreshed: 0 })
    renderTeamSwitcher()

    await waitFor(() =>
      expect(teamApi.refreshMaps).toHaveBeenCalledWith('team-1')
    )

    await user.click(screen.getByRole('button', { name: 'Switch team' }))

    await waitFor(() =>
      expect(teamApi.refreshMaps).toHaveBeenLastCalledWith('team-2')
    )

    expect(teamApi.refreshMaps).toHaveBeenCalledTimes(2)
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

  it('says the period has no maps', async () => {
    teamApi.getMaps.mockResolvedValue({ maps: [], stale: false })
    renderSection(TeamMapsSection, { ...filter, period: MapPeriod.Quarter })

    expect(await screen.findByText(en.map.emptyPeriod)).toBeInTheDocument()
  })

  it('shows skeletons, not the new search, while an empty list reloads', async () => {
    const user = userEvent.setup()

    teamApi.getMaps
      .mockResolvedValueOnce({ maps: [], stale: false })
      .mockReturnValueOnce(new Promise(() => {}))

    renderWithProviders(
      <QueryClientProvider client={new QueryClient()}>
        <ModalProvider>
          <SearchSwitcher />
        </ModalProvider>
      </QueryClientProvider>
    )

    expect(
      await screen.findByText('No maps found for "zzz"')
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Search dust' }))

    expect(
      await screen.findByRole('list', { name: en.loading })
    ).toBeInTheDocument()

    expect(
      screen.queryByText('No maps found for "dust"')
    ).not.toBeInTheDocument()
  })

  it('names the search when no map is found', async () => {
    teamApi.getMaps.mockResolvedValue({ maps: [], stale: false })
    renderSection(TeamMapsSection, { ...filter, search: 'dust' })

    expect(
      await screen.findByText('No maps found for "dust"')
    ).toBeInTheDocument()
  })

  it('shows an error and retries the maps', async () => {
    const user = userEvent.setup()

    teamApi.getMaps.mockRejectedValueOnce(new Error('boom'))
    renderSection()

    await user.click(await screen.findByRole('button', { name: en.tryAgain }))

    expect(teamApi.getMaps).toHaveBeenCalledTimes(2)
  })

  it('opens the stats of a played match in a dialog', async () => {
    const user = userEvent.setup()

    teamApi.getMaps.mockResolvedValue(mapsResponse)
    teamApi.getMatch.mockResolvedValue({ match: winWithBots })
    teamApi.getMatchAvatars.mockResolvedValue({ avatars: {} })
    userApi.getSteam.mockResolvedValue({ steam: null })

    renderSection()

    await user.click(await screen.findByText('5 matches'))
    await user.click(
      await screen.findByRole('button', {
        name: 'Show match stats, 12/12/2026'
      })
    )

    expect(
      await screen.findByRole('dialog', { name: en.match.stats })
    ).toBeInTheDocument()

    expect(await screen.findByText('BOT Rock')).toBeInTheDocument()
    expect(teamApi.getMatch).toHaveBeenCalledWith('team-1', 'm16')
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
