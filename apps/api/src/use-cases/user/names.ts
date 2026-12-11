import type { Database } from '@/data'

import { userRepo } from '@/data'

const NAME_MAX_LENGTH = 100

// A single free-text name: first word is the first name, the rest is the last name
const splitFullName = (fullName: string) => {
  const [firstName, ...rest] = fullName.trim().split(/\s+/)

  return {
    firstName: firstName.slice(0, NAME_MAX_LENGTH),
    lastName: rest.join(' ').slice(0, NAME_MAX_LENGTH) || undefined
  }
}

// Fills the names only when the user has none, never overwrites
export const fillMissingNames = async (
  userId: string,
  fullName: string | undefined,
  tx: Database
) => {
  const user = await userRepo.findById(userId, tx)

  if (!fullName?.trim() || user?.firstName || user?.lastName) {
    return
  }

  await userRepo.update(userId, splitFullName(fullName), tx)
}
