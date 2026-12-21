import { resources } from '@smela/i18n/resources'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  matchesFeed,
  OWNER_STEAM_ID
} from '@ui/components/matches/matches.mock'
import { ThemeProvider } from '@ui/contexts/ThemeContext'
import { ToastProvider } from '@ui/contexts/ToastContext'
import { teamApi, userApi } from '@ui/services/backend'
import { renderWithProviders } from '@ui/tests'

import { MatchesPage } from '../MatchesPage'

const en = resources.en.translation

vi.mock('@ui/hooks/useAuth', () => ({
  useCurrentUser: () => ({ team: { id: 'team-1' } })
}))

vi.mock('@ui/services/backend', () => ({
  teamApi: { getMatches: vi.fn() },
  userApi: { getSteam: vi.fn(), connectSteam: vi.fn() }
}))

const renderPage = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <MatchesPage />
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

describe('MatchesPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    window.localStorage.clear()
  })

  beforeEach(() => {
    userApi.getSteam.mockResolvedValue({ steam: { steamId: OWNER_STEAM_ID } })
  })

  it('loads the feed of the current team and shows the matches', async () => {
    teamApi.getMatches.mockResolvedValue(matchesFeed)
    renderPage()

    expect(await screen.findByText('Dust2')).toBeInTheDocument()
    expect(teamApi.getMatches).toHaveBeenCalledWith('team-1', {
      search: undefined
    })

    expect(screen.getAllByText(en.match.kda)).toHaveLength(
      matchesFeed.matches.length
    )
  })

  it('searches the feed by map once typing stops', async () => {
    const user = userEvent.setup()

    teamApi.getMatches.mockResolvedValue(matchesFeed)
    renderPage()

    await user.type(
      await screen.findByPlaceholderText(en.searchBy.maps),
      ' dust 2 '
    )

    await waitFor(() =>
      expect(teamApi.getMatches).toHaveBeenLastCalledWith('team-1', {
        search: 'dust 2'
      })
    )
  })

  it('switches the card view and remembers it', async () => {
    const user = userEvent.setup()

    teamApi.getMatches.mockResolvedValue({ matches: [matchesFeed.matches[0]] })
    const { unmount } = renderPage()

    await screen.findByText(en.match.kda)
    await user.click(screen.getByRole('button', { name: en.match.view.label }))
    await user.click(
      await screen.findByRole('menuitemradio', {
        name: en.match.view.minimal
      })
    )

    expect(screen.queryByText(en.match.kda)).not.toBeInTheDocument()

    unmount()
    renderPage()

    await screen.findByText('Dust2')

    expect(screen.queryByText(en.match.kda)).not.toBeInTheDocument()
  })

  it('asks to connect Steam and shows a dash for personal stats without an account', async () => {
    teamApi.getMatches.mockResolvedValue({ matches: [matchesFeed.matches[0]] })
    userApi.getSteam.mockResolvedValue({ steam: null })
    renderPage()

    await screen.findByText(en.match.kda)

    expect(screen.getByText(en.steam.notConnected)).toBeInTheDocument()
    expect(screen.getAllByText('-')).toHaveLength(3)
  })

  it('hides the Steam card for good once dismissed and points to the Profile page', async () => {
    const user = userEvent.setup()

    teamApi.getMatches.mockResolvedValue({ matches: [matchesFeed.matches[0]] })
    userApi.getSteam.mockResolvedValue({ steam: null })
    const { unmount } = renderPage()

    await user.click(await screen.findByRole('button', { name: en.dismiss }))

    expect(screen.queryByText(en.steam.notConnected)).not.toBeInTheDocument()
    expect(await screen.findByText(en.steam.dismissed)).toBeInTheDocument()

    unmount()
    renderPage()

    await screen.findByText(en.match.kda)

    expect(screen.queryByText(en.steam.notConnected)).not.toBeInTheDocument()
  })

  it('connects Steam and returns to the matches page afterwards', async () => {
    const assign = vi.fn()
    const user = userEvent.setup()

    vi.stubGlobal('location', { assign })
    teamApi.getMatches.mockResolvedValue({ matches: [matchesFeed.matches[0]] })
    userApi.getSteam.mockResolvedValue({ steam: null })
    userApi.connectSteam.mockResolvedValue({ url: 'https://steam.test/login' })
    renderPage()

    await user.click(
      await screen.findByRole('button', { name: en.steam.connect })
    )

    expect(userApi.connectSteam.mock.calls[0][0]).toEqual({
      returnTo: 'matches'
    })

    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith('https://steam.test/login')
    )
  })

  it('does not ask to connect Steam when the Steam account failed to load', async () => {
    teamApi.getMatches.mockResolvedValue({ matches: [matchesFeed.matches[0]] })
    userApi.getSteam.mockRejectedValue(new Error('boom'))
    renderPage()

    await screen.findByText(en.match.kda)

    expect(screen.queryByText(en.steam.notConnected)).not.toBeInTheDocument()
  })

  it('shows an error and retries the feed', async () => {
    const user = userEvent.setup()

    teamApi.getMatches.mockRejectedValueOnce(new Error('boom'))
    renderPage()

    await user.click(await screen.findByRole('button', { name: en.tryAgain }))

    expect(teamApi.getMatches).toHaveBeenCalledTimes(2)
  })
})
