import '@testing-library/jest-dom/vitest'

import { TextDecoder, TextEncoder } from 'node:util'

import { resources } from '@smela/i18n/resources'
import { cleanup } from '@testing-library/react'
import i18next from 'i18next'
import React from 'react'
import { initReactI18next } from 'react-i18next'

// Ensure text encoding/decoding works in JSDOM
globalThis.TextEncoder = TextEncoder
globalThis.TextDecoder = TextDecoder

// JSDOM lacks the Web Locks API. A single test context needs no exclusion,
// so the lock simply runs its callback
Object.defineProperty(navigator, 'locks', {
  value: { request: (_name, callback) => callback() }
})

// JSDOM has no layout, so scrolling is a no-op that tests can assert on
Element.prototype.scrollIntoView = vi.fn()

// Mock fetch globally
globalThis.fetch = vi.fn()

// Initialize i18n with static English translations so components render
// translated text instead of raw keys (HttpBackend won't work in jsdom)
i18next.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  showSupportNotice: false
})

const mockExecuteReCaptcha = vi.fn()
const mockResetReCaptcha = vi.fn()

globalThis.mockExecuteReCaptcha = mockExecuteReCaptcha
globalThis.mockResetReCaptcha = mockResetReCaptcha

vi.mock('@ui/components/InvisibleReCaptcha', async () => {
  const { useImperativeHandle } = await vi.importActual('react')

  return {
    InvisibleReCaptcha: ({ ref }) => {
      useImperativeHandle(ref, () => ({
        executeAsync: mockExecuteReCaptcha,
        reset: mockResetReCaptcha
      }))

      return null
    }
  }
})

const mockNavigate = vi.fn()

globalThis.mockNavigate = mockNavigate

vi.mock('@ui/hooks/useRouter', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/', search: '', hash: '', state: null }),
  useParams: () => ({}),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  useOutletContext: () => ({}),
  useRouteError: () => null,
  Outlet: () => null,
  Navigate: () => null,
  RouterLink: ({ to, children, ...props }) =>
    React.createElement('a', { href: to, ...props }, children),
  MemoryRouter: ({ children }) => children
}))

vi.mock('@ui/services/errorTracker', () => ({
  clearUser: vi.fn(),
  setUser: vi.fn(),
  initErrorTracker: vi.fn(),
  captureError: vi.fn(),
  captureMessage: vi.fn()
}))

// Clean up DOM after all tests
afterAll(() => {
  cleanup()
})
