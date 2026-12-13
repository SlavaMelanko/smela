import { renderHook } from '@testing-library/react'
import { LocaleProvider } from '@ui/contexts/LocaleContext'
import i18n from 'i18next'
import { createElement } from 'react'

import { useSteamToast } from '../useSteamToast'

const mockNavigate = vi.fn()
let mockSearch = ''

const toast = vi.hoisted(() => ({
  showSuccessToast: vi.fn(),
  showErrorToast: vi.fn()
}))

vi.mock('@ui/hooks/useToast', () => ({ useToast: () => toast }))

vi.mock('@ui/hooks/useRouter', () => ({
  useLocation: () => ({ pathname: '/account', hash: '#profile' }),
  useNavigate: () => mockNavigate,
  useSearchParams: () => [new URLSearchParams(mockSearch)]
}))

const wrapper = ({ children }) =>
  createElement(LocaleProvider, { i18n }, children)

const run = search => {
  mockSearch = search

  return renderHook(() => useSteamToast(), { wrapper })
}

describe('useSteamToast', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows a success toast and clears the query, keeping the hash', () => {
    run('steam=connected')

    expect(toast.showSuccessToast).toHaveBeenCalledWith(
      'Steam account connected.'
    )

    expect(mockNavigate).toHaveBeenCalledWith(
      { pathname: '/account', hash: '#profile' },
      { replace: true }
    )
  })

  it('shows the translated message for a known error code', () => {
    run('steam_error=auth/steam-connect-cancelled')

    expect(toast.showErrorToast).toHaveBeenCalledWith(
      'Steam connection was cancelled. Please try again.'
    )
  })

  it('falls back to the unknown error for an unknown code', () => {
    run('steam_error=auth/nope')

    expect(toast.showErrorToast).toHaveBeenCalledWith(i18n.t('error.unknown'))
  })

  it('does nothing without the query params', () => {
    run('')

    expect(toast.showSuccessToast).not.toHaveBeenCalled()
    expect(toast.showErrorToast).not.toHaveBeenCalled()
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})
