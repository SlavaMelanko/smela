export const fillRequestPasswordResetFormAndSubmit = async (page, email, t) => {
  await page.getByLabel(t.email.label).fill(email)

  await page.getByRole('button', { name: t.password.reset.request.cta }).click()
}

export const fillNewPasswordFormAndSubmit = async (page, newPassword, t) => {
  await page
    .getByRole('textbox', { name: t.newPassword.label })
    .fill(newPassword)

  await page.getByRole('button', { name: t.password.reset.set.cta }).click()
}

export const fillUpdatePasswordFormAndSubmit = async (
  page,
  { currentPassword, newPassword },
  t
) => {
  await page.getByLabel(t.currentPassword.label).fill(currentPassword)
  await page.getByLabel(t.newPassword.label).fill(newPassword)
  await page.getByRole('button', { name: t.password.update.cta }).click()
}
