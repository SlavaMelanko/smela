import { resources } from '@smela/i18n/resources'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MatchCardView } from '@ui/components/matches'
import { matchesFeed } from '@ui/components/matches/matches.mock'
import { teamApi } from '@ui/services/backend'
import { renderWithProviders } from '@ui/tests'
import { useState } from 'react'

import { TeamMatchesSection } from '../TeamMatchesSection'

const en = resources.en.translation

vi.mock('@ui/services/backend', () => ({
  teamApi: {
    getMatches: vi.fn(),
    getMatchAvatars: vi.fn(),
    refreshMaps: vi.fn()
  }
}))

const filter = { search: 'dust' }

const renderSection = props => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <TeamMatchesSection teamId='team-1' filter={filter} {...props} />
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
      <TeamMatchesSection teamId={teamId} filter={filter} />
    </>
  )
}

// Changing the search keeps the previous feed as placeholder data
const SearchSwitcher = () => {
  const [search, setSearch] = useState('zzz')

  return (
    <>
      <button type='button' onClick={() => setSearch('dust')}>
        Search dust
      </button>
      <TeamMatchesSection teamId='team-1' filter={{ search }} />
    </>
  )
}

describe('TeamMatchesSection', () => {
  beforeEach(() => {
    teamApi.getMatchAvatars.mockResolvedValue({ avatars: {} })
  })

  it('loads the feed of the given team with personal stats', async () => {
    teamApi.getMatches.mockResolvedValue(matchesFeed)
    renderSection()

    expect(await screen.findByText('Dust2')).toBeInTheDocument()
    expect(teamApi.getMatches).toHaveBeenCalledWith('team-1', filter)
    expect(screen.getAllByText(en.match.kda)).toHaveLength(
      matchesFeed.matches.length
    )
  })

  it('shows the cached Steam title of a workshop map', async () => {
    teamApi.getMatches.mockResolvedValue(matchesFeed)
    renderSection()

    expect(await screen.findByText('Thera')).toBeInTheDocument()
    expect(teamApi.refreshMaps).not.toHaveBeenCalled()
  })

  it('syncs stale map details with Steam, then reloads the feed', async () => {
    teamApi.getMatches
      .mockResolvedValueOnce({ ...matchesFeed, stale: true })
      .mockResolvedValue(matchesFeed)

    teamApi.refreshMaps.mockResolvedValue({ refreshed: 1 })
    renderSection()

    await waitFor(() => expect(teamApi.getMatches).toHaveBeenCalledTimes(2))
    expect(teamApi.refreshMaps).toHaveBeenCalledExactlyOnceWith('team-1')
    expect(teamApi.getMatchAvatars).toHaveBeenCalledOnce()
  })

  it('never shows the previous team matches for another team', async () => {
    const user = userEvent.setup()
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } }
    })

    teamApi.getMatches.mockImplementation(async teamId =>
      teamId === 'team-1' ? matchesFeed : new Promise(() => {})
    )

    renderWithProviders(
      <QueryClientProvider client={queryClient}>
        <TeamSwitcher />
      </QueryClientProvider>
    )

    expect(await screen.findByText('Dust2')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Switch team' }))

    expect(
      await screen.findByRole('list', { name: en.loading })
    ).toBeInTheDocument()

    expect(screen.queryByText('Dust2')).not.toBeInTheDocument()
  })

  it('hides personal stats in the minimal view', async () => {
    teamApi.getMatches.mockResolvedValue(matchesFeed)
    renderSection({ view: MatchCardView.Minimal })

    expect(await screen.findByText('Dust2')).toBeInTheDocument()
    expect(screen.queryByText(en.match.kda)).not.toBeInTheDocument()
  })

  it('shows skeletons while the feed loads', async () => {
    teamApi.getMatches.mockReturnValue(new Promise(() => {}))
    renderSection()

    expect(
      await screen.findByRole('list', { name: en.loading })
    ).toBeInTheDocument()
  })

  it('shows the empty state when the team has no matches', async () => {
    teamApi.getMatches.mockResolvedValue({ matches: [], stale: false })
    renderSection({ filter: {} })

    expect(await screen.findByText(en.match.empty)).toBeInTheDocument()
  })

  it('shows skeletons, not the new search, while an empty feed reloads', async () => {
    const user = userEvent.setup()

    teamApi.getMatches
      .mockResolvedValueOnce({ matches: [], stale: false })
      .mockReturnValueOnce(new Promise(() => {}))

    renderWithProviders(
      <QueryClientProvider client={new QueryClient()}>
        <SearchSwitcher />
      </QueryClientProvider>
    )

    expect(
      await screen.findByText('No matches found for "zzz"')
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Search dust' }))

    expect(
      await screen.findByRole('list', { name: en.loading })
    ).toBeInTheDocument()

    expect(
      screen.queryByText('No matches found for "dust"')
    ).not.toBeInTheDocument()
  })

  it('names the search when no match is found', async () => {
    teamApi.getMatches.mockResolvedValue({ matches: [], stale: false })
    renderSection()

    expect(
      await screen.findByText('No matches found for "dust"')
    ).toBeInTheDocument()
  })

  it('shows an error and retries the feed', async () => {
    const user = userEvent.setup()

    teamApi.getMatches.mockRejectedValueOnce(new Error('boom'))
    renderSection()

    await user.click(await screen.findByRole('button', { name: en.tryAgain }))

    expect(teamApi.getMatches).toHaveBeenCalledTimes(2)
  })
})
