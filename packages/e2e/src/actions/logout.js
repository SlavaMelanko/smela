export const logOut = async (page, t) => {
  await page.getByRole('button', { name: t.account, exact: true }).click()
  await page.getByRole('menuitem', { name: t.logout.verb }).click()
  await page.waitForURL('/login')
}
