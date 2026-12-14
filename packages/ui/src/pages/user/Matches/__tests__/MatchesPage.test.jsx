import { resources } from '@smela/i18n/resources'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  matchesFeed,
  OWNER_STEAM_ID
} from '@ui/components/matches/matches.mock'
import { teamApi, userApi } from '@ui/services/backend'
import { renderWithProviders } from '@ui/tests'

import { MatchesPage } from '../MatchesPage'

const en = resources.en.translation

vi.mock('@ui/hooks/useAuth', () => ({
  useCurrentUser: () => ({ team: { id: 'team-1' } })
}))

vi.mock('@ui/services/backend', () => ({
  teamApi: { getMatches: vi.fn() },
  userApi: { getSteam: vi.fn() }
}))

const renderPage = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <MatchesPage />
    </QueryClientProvider>
  )
}

describe('MatchesPage', () => {
  beforeEach(() => {
    userApi.getSteam.mockResolvedValue({ steam: { steamId: OWNER_STEAM_ID } })
  })

  it('loads the feed of the current team and shows the matches', async () => {
    teamApi.getMatches.mockResolvedValue(matchesFeed)
    renderPage()

    expect(await screen.findByText('de_dust2')).toBeInTheDocument()
    expect(teamApi.getMatches).toHaveBeenCalledWith('team-1')
    expect(screen.getAllByText(en.match.kda)).toHaveLength(
      matchesFeed.matches.length
    )
  })

  it('shows a dash for personal stats without a connected Steam account', async () => {
    teamApi.getMatches.mockResolvedValue({ matches: [matchesFeed.matches[0]] })
    userApi.getSteam.mockResolvedValue({ steam: null })
    renderPage()

    await screen.findByText(en.match.kda)

    expect(screen.getAllByText('-')).toHaveLength(3)
  })

  it('shows an error and retries the feed', async () => {
    const user = userEvent.setup()

    teamApi.getMatches.mockRejectedValueOnce(new Error('boom'))
    renderPage()

    await user.click(await screen.findByRole('button', { name: en.tryAgain }))

    expect(teamApi.getMatches).toHaveBeenCalledTimes(2)
  })
})
