import { resources } from '@smela/i18n/resources'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { winWithBots } from '@ui/components/matches/matches.mock'
import { Dialog, DialogContent, DialogPortal } from '@ui/components/ui'
import { teamKeys } from '@ui/hooks/useTeam'
import { teamApi, userApi } from '@ui/services/backend'
import { renderWithProviders } from '@ui/tests'

import { MatchDialog } from '../MatchDialog'

const en = resources.en.translation

vi.mock('@ui/services/backend', () => ({
  teamApi: { getMatch: vi.fn(), getMatchAvatars: vi.fn() },
  userApi: { getSteam: vi.fn() }
}))

const renderDialog = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <Dialog open>
        <DialogPortal>
          <DialogContent>
            <MatchDialog teamId='team-1' matchId='m1' onClose={vi.fn()} />
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </QueryClientProvider>
  )

  return queryClient
}

describe('MatchDialog', () => {
  beforeEach(() => {
    teamApi.getMatchAvatars.mockResolvedValue({ avatars: {} })
    userApi.getSteam.mockResolvedValue({ steam: null })
  })

  it('shows an error and retries the match', async () => {
    const user = userEvent.setup()

    teamApi.getMatch
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce({ match: winWithBots })

    renderDialog()

    await user.click(await screen.findByRole('button', { name: en.tryAgain }))

    expect(await screen.findByText('BOT Rock')).toBeInTheDocument()
  })

  it('keeps the loaded match when a background refetch fails', async () => {
    teamApi.getMatch
      .mockResolvedValueOnce({ match: winWithBots })
      .mockRejectedValueOnce(new Error('boom'))

    const queryClient = renderDialog()
    const queryKey = teamKeys.match('team-1', 'm1')

    await screen.findByText('BOT Rock')
    await queryClient.invalidateQueries({ queryKey })
    await waitFor(() =>
      expect(queryClient.getQueryState(queryKey).status).toBe('error')
    )

    expect(screen.getByText('BOT Rock')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: en.tryAgain })
    ).not.toBeInTheDocument()
  })
})
