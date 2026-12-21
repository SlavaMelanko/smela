import { copyIdAndVerify } from '@smela/e2e/actions'
import { waitForApiCall } from '@smela/e2e/api'
import { HttpStatus } from '@smela/ui/lib/net'
import {
  STEAM_CONNECT_PATH,
  STEAM_PATH,
  STEAM_SYNC_PATH
} from '@smela/ui/services/backend/paths'

import { expect, test } from './config/fixtures'

// Logic and error branches live in unit tests (SteamSection, useSteamToast and
// the API callback route). E2E keeps what needs a real browser: the redirect
// round trip with the real API, navigation, clipboard, dialog and menu focus

const userCredentials = {
  email: process.env.VITE_E2E_USER_EMAIL,
  password: process.env.VITE_E2E_USER_PASSWORD
}

const STEAM_HOST = 'https://steamcommunity.com'
const STEAM_CALLBACK_PATH = '/api/v1/auth/steam/callback'

const toast = page => page.locator('[data-sonner-toast]')

// The e2e user is shared and may already have Steam linked, so the account
// state is pinned. Connect and callback calls still hit the real API
const stubSteamAccount = (page, getSteam) =>
  page.route(`**${STEAM_PATH}`, route => {
    if (route.request().method() !== 'GET') {
      return route.fallback()
    }

    return route.fulfill({ json: { steam: getSteam() } })
  })

const openAccount = async (page, login, getSteam = () => null) => {
  await stubSteamAccount(page, getSteam)
  await login(userCredentials)
  await page.goto('/account')
}

test.describe('Steam account', () => {
  test('connect and cancel: round trip through Steam back to the account page', async ({
    page,
    t,
    login
  }) => {
    await openAccount(page, login)

    // Steam is the only external hop, so it is the only thing we stub
    await page.route(`${STEAM_HOST}/**`, route =>
      route.fulfill({ status: 200, contentType: 'text/html', body: 'steam' })
    )

    await expect(page.getByText(t.steam.notConnected)).toBeVisible()
    await expect(page.getByText(t.steam.description)).toBeVisible()

    const apiPromise = waitForApiCall(page, {
      path: STEAM_CONNECT_PATH,
      method: 'POST'
    })

    await page.getByRole('button', { name: t.steam.connect }).click()
    const { response } = await apiPromise

    // Steam is off on an API without STEAM_WEB_API_KEY
    test.skip(
      response.status() === HttpStatus.SERVICE_UNAVAILABLE,
      'Set STEAM_WEB_API_KEY on the API to run this test'
    )

    await page.waitForURL(`${STEAM_HOST}/openid/login**`)

    // The real API issued a one-time state and told Steam where to return
    const steamUrl = new URL(page.url())
    const returnTo = new URL(steamUrl.searchParams.get('openid.return_to'))

    expect(steamUrl.searchParams.get('openid.mode')).toBe('checkid_setup')
    expect(returnTo.pathname).toBe(STEAM_CALLBACK_PATH)
    expect(returnTo.searchParams.get('state')).toBeTruthy()

    // The user cancels at Steam, which sends the browser back to the API
    returnTo.searchParams.set('openid.mode', 'cancel')
    await page.goto(returnTo.toString())

    await page.waitForURL(/\/account/)
    await expect(
      toast(page).getByText(t.backend['auth/steam-connect-cancelled'])
    ).toBeVisible()

    await expect(page.getByText(t.steam.notConnected)).toBeVisible()
    await expect(page).not.toHaveURL(/steam_error=/)
  })

  test('account page: Steam lives on the Profile tab only', async ({
    page,
    t,
    login
  }) => {
    await stubSteamAccount(page, () => null)
    await login(userCredentials)

    await page.getByRole('button', { name: t.account, exact: true }).click()
    await page.getByRole('menuitem', { name: t.account, exact: true }).click()

    await expect(page).toHaveURL(/\/account/)
    await expect(
      page.getByRole('tab', { name: t.profile.label })
    ).toHaveAttribute('aria-selected', 'true')

    await expect(page.getByText(t.steam.notConnected)).toBeVisible()

    await page.getByRole('tab', { name: t.appearance }).click()
    await expect(page.getByText(t.steam.notConnected)).toBeHidden()

    await page.getByRole('tab', { name: t.profile.label }).click()
    await expect(page.getByText(t.steam.notConnected)).toBeVisible()
  })

  test('matches page: dismissed card stays hidden until its stored flag is gone', async ({
    page,
    t,
    login
  }) => {
    await stubSteamAccount(page, () => null)
    await login(userCredentials)
    await page.goto('/matches')

    const card = page.getByText(t.steam.notConnected)

    await expect(card).toBeVisible()

    await page.getByRole('button', { name: t.dismiss }).click()

    await expect(card).toBeHidden()
    await expect(toast(page).getByText(t.steam.dismissed)).toBeVisible()

    await page.reload()
    await expect(page.getByPlaceholder(t.searchBy.maps)).toBeVisible()
    await expect(card).toBeHidden()

    await page.evaluate(() =>
      window.localStorage.removeItem('steam_connect_dismissed')
    )

    await page.reload()

    await expect(card).toBeVisible()
  })

  // A real connection needs Steam to confirm the login, so the API is stubbed
  // here. It checks what the browser adds: links, clipboard, menu and dialog
  test.describe('connected account', () => {
    const steam = {
      steamId: '76561198000000000',
      personaName: 'e2e-gamer',
      avatarUrl: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
      profileUrl: 'https://steamcommunity.com/id/e2e-gamer',
      accountCreatedAt: '2015-01-01T00:00:00.000Z',
      connectedAt: '2026-01-01T00:00:00.000Z'
    }

    let connected

    test.beforeEach(async ({ page, login }) => {
      connected = true

      await page.route(`**${STEAM_PATH}`, route => {
        if (route.request().method() !== 'DELETE') {
          return route.fallback()
        }

        connected = false

        return route.fulfill({ json: { success: true } })
      })

      await page.route(`**${STEAM_SYNC_PATH}`, route =>
        route.fulfill({
          json: { steam: { ...steam, personaName: 'e2e-synced' } }
        })
      )

      await openAccount(page, login, () => (connected ? steam : null))
    })

    test('shows the profile link and copies the Steam ID', async ({
      page,
      t
    }) => {
      await expect(
        page.getByRole('heading', { name: steam.personaName })
      ).toBeVisible()

      await expect(
        page.getByRole('link', { name: /steamcommunity\.com\/id\/e2e-gamer/ })
      ).toHaveAttribute('href', steam.profileUrl)

      await expect(page.getByText(t.steam.connectedAt)).toBeVisible()

      await copyIdAndVerify(
        page,
        { id: steam.steamId, label: t.steam.copyId },
        t
      )
    })

    test('syncs the profile from the menu', async ({ page, t }) => {
      await page.getByRole('button', { name: t.moreActions }).click()
      await page.getByRole('menuitem', { name: t.steam.sync }).click()

      await expect(toast(page).getByText(t.steam.synced)).toBeVisible()
      await expect(
        page.getByRole('heading', { name: 'e2e-synced' })
      ).toBeVisible()
    })

    test('disconnect: dialog can be dismissed, then confirmed', async ({
      page,
      t
    }) => {
      const dialog = page.getByRole('dialog')

      const openDialog = async () => {
        await page.getByRole('button', { name: t.moreActions }).click()
        await page
          .getByRole('menuitem', { name: t.steam.disconnect.title })
          .click()
      }

      await openDialog()
      await expect(
        dialog.getByText(t.steam.disconnect.description)
      ).toBeVisible()

      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(
        page.getByRole('heading', { name: steam.personaName })
      ).toBeVisible()

      await openDialog()
      await dialog.getByRole('button', { name: t.steam.disconnect.cta }).click()

      await expect(dialog).toBeHidden()
      await expect(
        toast(page).getByText(t.steam.disconnect.success)
      ).toBeVisible()

      await expect(page.getByText(t.steam.notConnected)).toBeVisible()
    })
  })
})
