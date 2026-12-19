import { resources } from '@smela/i18n/resources'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LocaleProvider } from '@ui/contexts/LocaleContext'
import { ModalProvider } from '@ui/contexts/ModalContext'
import { MemoryRouter } from '@ui/hooks/useRouter'
import { teamApi } from '@ui/services/backend'
import i18n from 'i18next'

import { TeamSessionsSection } from '../TeamSessionsSection'

const en = resources.en.translation

const toast = vi.hoisted(() => ({
  showSuccessToast: vi.fn(),
  showErrorToast: vi.fn()
}))

vi.mock('@ui/hooks/useToast', () => ({ useToast: () => toast }))

vi.mock('@ui/services/backend', () => ({
  teamApi: {
    getSessions: vi.fn(),
    getWorkshopMaps: vi.fn(),
    createSessionsFromMatches: vi.fn(),
    addSessionLink: vi.fn(),
    removeSessionLink: vi.fn()
  }
}))

const link = {
  id: 'link-1',
  title: 'Stream VOD',
  url: 'https://example.com/vod',
  createdAt: '2026-12-12T22:00:00.000Z'
}

const sessionsResponse = {
  sessions: [
    {
      id: 'session-1',
      date: '2026-12-12',
      matches: [
        {
          id: 'match-1',
          mapName: 'de_dust2',
          workshopId: null,
          mode: 'competitive',
          ctScore: 13,
          tScore: 9,
          startedAt: '2026-12-12T19:00:00.000Z',
          endedAt: '2026-12-12T19:40:00.000Z'
        }
      ],
      links: [link]
    }
  ],
  unassignedMatchCount: 4
}

const renderSection = props => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <LocaleProvider i18n={i18n}>
          <ModalProvider>
            <TeamSessionsSection teamId='team-1' {...props} />
          </ModalProvider>
        </LocaleProvider>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('TeamSessionsSection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    teamApi.getSessions.mockResolvedValue(sessionsResponse)
    teamApi.getWorkshopMaps.mockResolvedValue({ maps: {} })
  })

  it('shows the sessions of the team with their matches and links', async () => {
    renderSection()

    expect(await screen.findByText('Dust2')).toBeInTheDocument()
    expect(teamApi.getSessions).toHaveBeenCalledWith('team-1')
    expect(screen.getByText(/December 12, 2026/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Stream VOD/ })).toHaveAttribute(
      'href',
      link.url
    )
  })

  it('links each match to the feed that holds it', async () => {
    renderSection({ getMatchLink: match => `/matches?match=${match.id}` })

    expect(
      await screen.findByRole('link', { name: 'Open the Dust2 match' })
    ).toHaveAttribute('href', '/matches?match=match-1')
  })

  it('shows no match links when the app gives none', async () => {
    renderSection()

    await screen.findByText('Dust2')

    expect(
      screen.queryByRole('link', { name: /Open the/ })
    ).not.toBeInTheDocument()
  })

  it('hides admin controls from members', async () => {
    renderSection()

    await screen.findByText('Dust2')

    expect(
      screen.queryByRole('button', { name: en.sessionLink.add.title })
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: en.session.fromMatches.cta })
    ).not.toBeInTheDocument()
  })

  it('shows the empty state when the team has no sessions', async () => {
    teamApi.getSessions.mockResolvedValue({
      sessions: [],
      unassignedMatchCount: 0
    })

    renderSection()

    expect(await screen.findByText(en.session.empty)).toBeInTheDocument()
  })

  describe('as an admin', () => {
    it('creates sessions from earlier matches', async () => {
      const user = userEvent.setup()

      teamApi.createSessionsFromMatches.mockResolvedValue({
        createdSessions: 2,
        assignedMatches: 4
      })

      renderSection({ canManage: true })

      await user.click(
        await screen.findByRole('button', { name: en.session.fromMatches.cta })
      )

      await waitFor(() =>
        expect(teamApi.createSessionsFromMatches).toHaveBeenCalledWith('team-1')
      )

      expect(toast.showSuccessToast).toHaveBeenCalledWith(
        '4 matches added to their sessions.'
      )
    })

    it('hides the create button when every match has a session', async () => {
      teamApi.getSessions.mockResolvedValue({
        ...sessionsResponse,
        unassignedMatchCount: 0
      })

      renderSection({ canManage: true })

      await screen.findByText('Dust2')

      expect(
        screen.queryByRole('button', { name: en.session.fromMatches.cta })
      ).not.toBeInTheDocument()
    })

    it('adds a link to a session', async () => {
      const user = userEvent.setup()

      teamApi.addSessionLink.mockResolvedValue({ link })
      renderSection({ canManage: true })

      await user.click(
        await screen.findByRole('button', { name: en.sessionLink.add.title })
      )

      const dialog = await screen.findByRole('dialog')

      await user.type(
        within(dialog).getByLabelText(en.sessionLink.title.label, {
          exact: false
        }),
        'Highlights'
      )

      await user.type(
        within(dialog).getByLabelText(en.url.label, { exact: false }),
        'https://example.com/highlights'
      )

      await user.click(
        within(dialog).getByRole('button', { name: en.sessionLink.add.cta })
      )

      await waitFor(() =>
        expect(teamApi.addSessionLink).toHaveBeenCalledWith(
          'team-1',
          'session-1',
          { title: 'Highlights', url: 'https://example.com/highlights' }
        )
      )
    })

    it('rejects a link that is not https', async () => {
      const user = userEvent.setup()

      renderSection({ canManage: true })

      await user.click(
        await screen.findByRole('button', { name: en.sessionLink.add.title })
      )

      const dialog = await screen.findByRole('dialog')

      await user.type(
        within(dialog).getByLabelText(en.sessionLink.title.label, {
          exact: false
        }),
        'Highlights'
      )

      await user.type(
        within(dialog).getByLabelText(en.url.label, { exact: false }),
        'http://example.com'
      )

      await user.click(
        within(dialog).getByRole('button', { name: en.sessionLink.add.cta })
      )

      expect(
        await within(dialog).findByText(en.url.error.format)
      ).toBeInTheDocument()

      expect(teamApi.addSessionLink).not.toHaveBeenCalled()
    })

    it('removes a link after confirmation', async () => {
      const user = userEvent.setup()

      teamApi.removeSessionLink.mockResolvedValue({ link: { id: link.id } })
      renderSection({ canManage: true })

      await user.click(
        await screen.findByRole('button', { name: 'Remove Stream VOD' })
      )

      const dialog = await screen.findByRole('dialog')

      await user.click(
        within(dialog).getByRole('button', { name: en.sessionLink.remove.cta })
      )

      await waitFor(() =>
        expect(teamApi.removeSessionLink).toHaveBeenCalledWith(
          'team-1',
          'session-1',
          link.id
        )
      )
    })
  })
})
