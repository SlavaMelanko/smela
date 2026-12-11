import { logOut } from '@smela/e2e/actions'
import { waitForApiCall } from '@smela/e2e/api'
import { HttpStatus } from '@smela/ui/lib/net'
import { ME_PATH } from '@smela/ui/services/backend/paths'

import { expect, test } from './config/fixtures'

const supportCredentials = {
  email: process.env.VITE_E2E_SUPPORT_EMAIL,
  password: process.env.VITE_E2E_SUPPORT_PASSWORD
}

// The seeded team that test members are linked to
const teamWithMembers = process.env.VITE_E2E_TEAM_WITH_MEMBERS

const searchAndOpen = async (page, t, query) => {
  await page.getByRole('searchbox', { name: t.searchBy.teams }).fill(query)
  await expect(page.getByRole('row')).toHaveCount(2) // header + 1 result
  await page.getByRole('row').nth(1).click()
}

test.describe('Read-Only Admin: Authentication', () => {
  test('Login returns only view:dashboard, view:teams and view:users permissions', async ({
    page,
    login
  }) => {
    await login(supportCredentials)

    const expected = ['view:dashboard', 'view:teams', 'view:users']

    const mePromise = waitForApiCall(page, {
      path: ME_PATH,
      status: HttpStatus.OK,
      validateResponse: body =>
        Array.isArray(body.permissions) &&
        body.permissions.length === expected.length &&
        expected.every(p => body.permissions.includes(p))
    })

    await page.reload()
    const { body } = await mePromise

    expect(body.permissions).toEqual(expect.arrayContaining(expected))
    expect(body.permissions).toHaveLength(expected.length)
  })
})

test.describe('Read-Only Admin: Users', () => {
  test.beforeEach(async ({ login }) => {
    await login(supportCredentials)
  })

  test.afterEach(async ({ page, t }) => {
    await logOut(page, t)
  })

  test('User profile form fields are read-only and Save button is hidden', async ({
    page,
    t
  }) => {
    await page.goto('/users')
    await page.getByRole('row').nth(1).click()

    // Profile tab: fields must be read-only, Save button hidden
    for (const label of [
      t.nickname.label,
      t.firstName.label,
      t.lastName.label
    ]) {
      await expect(page.getByLabel(label)).toHaveAttribute('readonly', '')
    }

    await expect(page.getByLabel(t.status.name)).toHaveAttribute(
      'aria-readonly',
      'true'
    )

    await expect(page.getByRole('button', { name: t.save })).not.toBeVisible()
  })

  test('User membership form fields are read-only and Remove button is hidden', async ({
    page,
    t
  }) => {
    // Navigate via the team members list to get a user with a membership
    await page.goto('/teams')
    await searchAndOpen(page, t, teamWithMembers)
    await page.getByRole('tab', { name: t.team.tabs.members.label }).click()

    const memberRow = page.getByRole('row').nth(1)

    await expect(memberRow).toBeVisible()
    await memberRow.click()

    await page.getByRole('tab', { name: t.membership }).click()

    // Membership tab: Position field read-only, Save and Remove buttons hidden
    await expect(page.getByLabel(t.position.label)).toHaveAttribute(
      'readonly',
      ''
    )

    await expect(page.getByRole('button', { name: t.save })).not.toBeVisible()

    await expect(
      page.getByRole('button', { name: t.team.members.remove.cta })
    ).not.toBeVisible()
  })
})

test.describe('Read-Only Admin: Profile', () => {
  test.beforeEach(async ({ login }) => {
    await login(supportCredentials)
  })

  test.afterEach(async ({ page, t }) => {
    await logOut(page, t)
  })

  test('Date format picked on Appearance tab applies to Profile tab dates', async ({
    page,
    t
  }) => {
    const dateFields = ['#createdAt', '#updatedAt']

    const formats = [
      {
        label: t.format.date.values.short,
        pattern: /^[A-Za-z]{3} \d{1,2}, \d{4}$/
      }, // Sep 10, 2026
      {
        label: t.format.date.values.full,
        pattern: /^[A-Za-z]+day, [A-Za-z]+ \d{1,2}, \d{4}$/
      }, // Thursday, September 10, 2026
      { label: t.format.date.values.numeric, pattern: /^\d{2}\/\d{2}\/\d{4}$/ } // 09/10/2026
    ]

    await page.goto('/account')

    for (const { label, pattern } of formats) {
      await page.getByRole('tab', { name: t.appearance }).click()
      await page.getByRole('radio', { name: label }).click()
      await page.getByRole('tab', { name: t.profile.title }).click()

      for (const field of dateFields) {
        await expect(page.locator(field)).toHaveText(pattern)
      }
    }
  })
})

test.describe('Read-Only Admin: Teams', () => {
  test.beforeEach(async ({ login }) => {
    await login(supportCredentials)
  })

  test.afterEach(async ({ page, t }) => {
    await logOut(page, t)
  })

  test('Create team button is not visible', async ({ page, t }) => {
    await page.goto('/teams')

    await expect(
      page.getByRole('button', { name: t.team.add.cta })
    ).not.toBeVisible()
  })

  test('Team general form fields are read-only and Invite button is hidden', async ({
    page,
    t
  }) => {
    await page.goto('/teams')
    // Open first team row
    await page.getByRole('row').nth(1).click()

    // Profile tab: fields must be read-only, Save button hidden
    for (const label of [t.name.label, t.website.label, t.description.label]) {
      await expect(page.getByLabel(label)).toHaveAttribute('readonly', '')
    }

    await expect(page.getByRole('button', { name: t.save })).not.toBeVisible()

    // Members tab: Invite button hidden
    await page.getByRole('tab', { name: t.team.tabs.members.label }).click()
    await expect(
      page.getByRole('button', { name: t.invite.cta })
    ).not.toBeVisible()
  })

  test('Member row context menu shows only Open action', async ({
    page,
    t
  }) => {
    await page.goto('/teams')
    await searchAndOpen(page, t, teamWithMembers)
    await page.getByRole('tab', { name: t.team.tabs.members.label }).click()

    const memberRow = page.getByRole('row').nth(1)

    await expect(memberRow).toBeVisible()
    // Right-click first member row to open context menu
    await memberRow.click({ button: 'right' })

    // Check visible menu items
    for (const name of [t.contextMenu.open]) {
      await expect(page.getByRole('menuitem', { name })).toBeVisible()
    }

    // Check hidden menu items
    for (const name of [t.contextMenu.invite, t.contextMenu.remove]) {
      await expect(page.getByRole('menuitem', { name })).not.toBeVisible()
    }

    // Close context menu
    await page.keyboard.press('Escape')
  })
})
