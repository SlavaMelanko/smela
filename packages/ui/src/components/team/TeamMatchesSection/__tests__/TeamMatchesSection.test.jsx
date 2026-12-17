import { resources } from '@smela/i18n/resources'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MatchCardView } from '@ui/components/matches'
import { matchesFeed } from '@ui/components/matches/matches.mock'
import { teamApi } from '@ui/services/backend'
import { renderWithProviders } from '@ui/tests'

import { TeamMatchesSection } from '../TeamMatchesSection'

const en = resources.en.translation

vi.mock('@ui/services/backend', () => ({
  teamApi: {
    getMatches: vi.fn(),
    getMatchAvatars: vi.fn(),
    getMatchMapImages: vi.fn()
  }
}))

const renderSection = props => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <TeamMatchesSection teamId='team-1' {...props} />
    </QueryClientProvider>
  )
}

describe('TeamMatchesSection', () => {
  beforeEach(() => {
    teamApi.getMatchAvatars.mockResolvedValue({ avatars: {} })
    teamApi.getMatchMapImages.mockResolvedValue({ images: {} })
  })

  it('loads the feed of the given team with personal stats', async () => {
    teamApi.getMatches.mockResolvedValue(matchesFeed)
    renderSection()

    expect(await screen.findByText('de_dust2')).toBeInTheDocument()
    expect(teamApi.getMatches).toHaveBeenCalledWith('team-1')
    expect(screen.getAllByText(en.match.kda)).toHaveLength(
      matchesFeed.matches.length
    )
  })

  it('hides personal stats in the minimal view', async () => {
    teamApi.getMatches.mockResolvedValue(matchesFeed)
    renderSection({ view: MatchCardView.Minimal })

    expect(await screen.findByText('de_dust2')).toBeInTheDocument()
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
    teamApi.getMatches.mockResolvedValue({ matches: [] })
    renderSection()

    expect(await screen.findByText(en.match.empty)).toBeInTheDocument()
  })

  it('shows an error and retries the feed', async () => {
    const user = userEvent.setup()

    teamApi.getMatches.mockRejectedValueOnce(new Error('boom'))
    renderSection()

    await user.click(await screen.findByRole('button', { name: en.tryAgain }))

    expect(teamApi.getMatches).toHaveBeenCalledTimes(2)
  })
})
