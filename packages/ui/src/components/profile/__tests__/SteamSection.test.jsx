import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LocaleProvider } from '@ui/contexts/LocaleContext'
import { ModalProvider } from '@ui/contexts/ModalContext'
import { MemoryRouter } from '@ui/hooks/useRouter'
import { userApi } from '@ui/services/backend'
import i18n from 'i18next'

import { SteamSection } from '../SteamSection'

const toast = vi.hoisted(() => ({
  showSuccessToast: vi.fn(),
  showErrorToast: vi.fn()
}))

vi.mock('@ui/hooks/useToast', () => ({ useToast: () => toast }))

vi.mock('@ui/services/backend', () => ({
  userApi: {
    getSteam: vi.fn(),
    connectSteam: vi.fn(),
    syncSteam: vi.fn(),
    disconnectSteam: vi.fn()
  }
}))

const steam = {
  steamId: '76561198000000000',
  personaName: 'gamer',
  avatarUrl: 'https://example.com/avatar.jpg',
  profileUrl: 'https://steamcommunity.com/id/gamer',
  accountCreatedAt: '2015-01-01T00:00:00.000Z',
  connectedAt: '2026-01-01T00:00:00.000Z'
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
            <SteamSection {...props} />
          </ModalProvider>
        </LocaleProvider>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

const openMenuItem = async (user, name) => {
  await user.click(await screen.findByRole('button', { name: 'More actions' }))
  await user.click(await screen.findByRole('menuitem', { name }))
}

describe('SteamSection', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('not connected', () => {
    beforeEach(() => {
      userApi.getSteam.mockResolvedValue({ steam: null })
    })

    it('shows the connect card', async () => {
      renderSection()

      expect(await screen.findByText('Steam not connected')).toBeVisible()
      expect(
        screen.getByRole('button', { name: 'Connect Steam' })
      ).toBeEnabled()
    })

    it('sends the browser to the Steam url on connect', async () => {
      const assign = vi.fn()

      vi.stubGlobal('location', { assign })
      userApi.connectSteam.mockResolvedValue({
        url: 'https://steam.test/login'
      })

      const user = userEvent.setup()

      renderSection()
      await user.click(
        await screen.findByRole('button', { name: 'Connect Steam' })
      )

      await waitFor(() =>
        expect(assign).toHaveBeenCalledWith('https://steam.test/login')
      )

      expect(userApi.connectSteam.mock.calls[0][0]).toEqual({
        returnTo: 'account'
      })
    })
  })

  describe('read-only', () => {
    it('shows nothing when not connected', async () => {
      userApi.getSteam.mockResolvedValue({ steam: null })

      const { container } = renderSection({ readOnly: true })

      await waitFor(() => expect(userApi.getSteam).toHaveBeenCalled())
      expect(container).toBeEmptyDOMElement()
    })

    it('shows the account with sync and disconnect disabled', async () => {
      userApi.getSteam.mockResolvedValue({ steam })
      const user = userEvent.setup()

      renderSection({ readOnly: true })
      await user.click(
        await screen.findByRole('button', { name: 'More actions' })
      )

      expect(
        await screen.findByRole('menuitem', { name: 'Sync now' })
      ).toHaveAttribute('aria-disabled', 'true')

      expect(
        screen.getByRole('menuitem', { name: 'Disconnect Steam' })
      ).toHaveAttribute('aria-disabled', 'true')
    })
  })

  describe('connected', () => {
    beforeEach(() => {
      userApi.getSteam.mockResolvedValue({ steam })
    })

    it('shows the Steam account', async () => {
      renderSection()

      expect(
        await screen.findByRole('heading', { name: steam.personaName })
      ).toBeVisible()
    })

    it('syncs and shows a success toast', async () => {
      userApi.syncSteam.mockResolvedValue({
        steam: { ...steam, personaName: 'renamed' }
      })

      const user = userEvent.setup()

      renderSection()
      await openMenuItem(user, 'Sync now')

      expect(
        await screen.findByRole('heading', { name: 'renamed' })
      ).toBeVisible()

      expect(toast.showSuccessToast).toHaveBeenCalledWith(
        'Steam profile synced.'
      )
    })

    it('disconnects after confirmation and shows the connect card', async () => {
      userApi.disconnectSteam.mockResolvedValue({ success: true })
      const user = userEvent.setup()

      renderSection()
      await openMenuItem(user, 'Disconnect Steam')
      await user.click(
        await screen.findByRole('button', { name: 'Disconnect' })
      )

      expect(await screen.findByText('Steam not connected')).toBeVisible()
      expect(userApi.disconnectSteam).toHaveBeenCalledTimes(1)
      expect(toast.showSuccessToast).toHaveBeenCalledWith(
        'Steam account disconnected.'
      )
    })

    it('does not disconnect when the dialog is cancelled', async () => {
      const user = userEvent.setup()

      renderSection()
      await openMenuItem(user, 'Disconnect Steam')
      await user.click(await screen.findByRole('button', { name: 'Cancel' }))

      expect(userApi.disconnectSteam).not.toHaveBeenCalled()
      expect(
        screen.getByRole('heading', { name: steam.personaName })
      ).toBeVisible()
    })
  })
})
