/* eslint-disable no-console */

/**
 * Seed initial data required to start the application
 *
 * Always seeds: permissions, system users (owner, admin, support admin)
 * Non-production only: teams and test users
 *
 * Usage:
 *   bun run db:seed (needs src/data/scripts/.env, see .env.example)
 */

import { faker } from '@faker-js/faker'
import { and, eq, isNull, sql } from 'drizzle-orm'

import type { PermissionsInput } from '@/types'

import { isProdEnv } from '@/env'
import { hashPassword } from '@/security/password'
import { EmailSenderType } from '@/services/email'
import {
  Action,
  AuthProvider,
  getMemberDefaultPermissions,
  getMemberFullPermissions,
  getUserDefaultPermissions,
  MembershipStatus,
  Resource,
  Role,
  UserStatus
} from '@/types'

import { db } from '../clients'
import { rbacRepo, teamRepo } from '../repositories'
import {
  authTable,
  emailSenderProfilesTable,
  membershipsTable,
  permissionsTable,
  socialLinksTable,
  teamsTable,
  userRoleTable,
  usersTable
} from '../schema'

// Seed faker for consistent data across runs
faker.seed(42)

// eslint-disable-next-line node/no-process-env
const SEED_USER_PASSWORD = process.env['SEED_USER_PASSWORD']

if (!SEED_USER_PASSWORD) {
  console.error(
    '❌ SEED_USER_PASSWORD is not set, see src/data/scripts/.env.example'
  )
  process.exit(1)
}

const seedPermissions = async () => {
  const allResources = Object.values(Resource)
  const allActions = Object.values(Action)

  const existingPermissions = await db.select().from(permissionsTable)

  const permissionsToInsert: {
    action: Action
    resource: Resource
  }[] = []

  // Build missing (action, resource) pairs
  for (const resource of allResources) {
    for (const action of allActions) {
      const permissionExists = existingPermissions.some(
        p => p.resource === resource && p.action === action
      )

      if (!permissionExists) {
        permissionsToInsert.push({ resource, action })
      }
    }
  }

  if (!permissionsToInsert.length) {
    console.log('✅ Permissions already seeded')

    return
  }

  await db.insert(permissionsTable).values(permissionsToInsert)

  console.log(`✅ ${permissionsToInsert.length} permissions seeded`)
}

const seedEmailSenderProfiles = async () => {
  const emailSenderProfiles = [
    {
      profile: EmailSenderType.System,
      email: 'noreply@smela.me',
      name: 'SMELA',
      description: 'Transactional and system notifications'
    },
    {
      profile: EmailSenderType.Support,
      email: 'support@smela.me',
      name: 'SMELA Support',
      description: 'Customer support and help requests'
    },
    {
      profile: EmailSenderType.Security,
      email: 'security@smela.me',
      name: 'SMELA Security',
      description: 'Security alerts and account protection'
    }
  ]

  await db
    .insert(emailSenderProfilesTable)
    .values(emailSenderProfiles)
    .onConflictDoUpdate({
      target: emailSenderProfilesTable.profile,
      set: {
        email: sql`excluded.email`,
        name: sql`excluded.name`,
        description: sql`excluded.description`,
        updatedAt: new Date()
      }
    })

  console.log(`✅ ${emailSenderProfiles.length} email sender profiles seeded`)
}

const seedSocialLinks = async () => {
  const socialLinks = [
    {
      name: 'Facebook',
      url: 'https://facebook.com/smela',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>'
    },
    {
      name: 'GitHub',
      url: 'https://github.com/smela',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></svg>'
    },
    {
      name: 'LinkedIn',
      url: 'https://linkedin.com/smela',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></svg>'
    }
  ]

  await db
    .insert(socialLinksTable)
    .values(socialLinks)
    .onConflictDoUpdate({
      target: socialLinksTable.name,
      set: {
        url: sql`excluded.url`,
        svg: sql`excluded.svg`,
        updatedAt: new Date()
      }
    })

  console.log(`✅ ${socialLinks.length} social links seeded`)
}

interface TeamCreator {
  teamId: string
  email: string
}

const seedTeams = async () => {
  const teams = [
    {
      name: faker.company.name(),
      website: faker.internet.url(),
      description: faker.company.catchPhrase(),
      creatorEmail: 'admin@smela.me'
    },
    {
      // Fixed name so e2e tests can find the team its members are linked to
      name: 'Kemmer and Co',
      website: faker.internet.url(),
      description: faker.company.catchPhrase(),
      creatorEmail: 'alyce96@gmail.com'
    }
  ]

  let secondTeamId: string | null = null
  const teamCreators: TeamCreator[] = []

  for (let i = 0; i < teams.length; i++) {
    const team = teams[i]

    const [existingTeam] = await db
      .select()
      .from(teamsTable)
      .where(eq(teamsTable.name, team.name))

    if (existingTeam) {
      console.log(`✅ ${team.name} team already exists`)
      teamCreators.push({ teamId: existingTeam.id, email: team.creatorEmail })
      if (i === 1) {
        secondTeamId = existingTeam.id
      }
      continue
    }

    const [createdTeam] = await db
      .insert(teamsTable)
      .values({
        name: team.name,
        website: team.website,
        description: team.description
      })
      .returning({ id: teamsTable.id })

    console.log(`✅ ${team.name} team seeded`)
    teamCreators.push({ teamId: createdTeam.id, email: team.creatorEmail })

    if (i === 1) {
      secondTeamId = createdTeam.id
    }
  }

  return { teamId: secondTeamId!, teamCreators }
}

// Creators are users seeded after teams, so link them once both exist.
// Fills only empty creators to keep reruns from overwriting real data
const seedTeamCreators = async (teamCreators: TeamCreator[]) => {
  for (const { teamId, email } of teamCreators) {
    const [creator] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, email))

    await db
      .update(teamsTable)
      .set({ createdBy: creator.id })
      .where(and(eq(teamsTable.id, teamId), isNull(teamsTable.createdBy)))
  }

  console.log(`✅ ${teamCreators.length} team creators linked`)
}

// System users (Owner, Admin) - no team linking
const seedSystemUsers = async () => {
  const systemUsers: {
    firstName: string
    lastName: string
    email: string
    password: string
    role: Role
    status: UserStatus
    userPermissions: PermissionsInput
  }[] = [
    {
      firstName: 'Slava',
      lastName: 'Owner',
      email: 'owner@smela.me',
      password: SEED_USER_PASSWORD,
      role: Role.Owner,
      status: UserStatus.Active,
      userPermissions: {
        [Resource.Admins]: { [Action.Manage]: true },
        [Resource.Users]: { [Action.Manage]: true },
        [Resource.Teams]: { [Action.Manage]: true },
        [Resource.Dashboard]: { [Action.Manage]: true },
        [Resource.System]: { [Action.Manage]: true }
      }
    },
    {
      firstName: 'System',
      lastName: 'Admin',
      email: 'admin@smela.me',
      password: SEED_USER_PASSWORD,
      role: Role.Admin,
      status: UserStatus.Active,
      userPermissions: {
        [Resource.Users]: { [Action.Manage]: true },
        [Resource.Teams]: { [Action.Manage]: true },
        [Resource.Dashboard]: { [Action.Manage]: true },
        [Resource.System]: { [Action.Manage]: true }
      }
    },
    {
      firstName: 'Support',
      lastName: 'Admin',
      email: 'support@smela.me',
      password: SEED_USER_PASSWORD,
      role: Role.Admin,
      status: UserStatus.Active,
      userPermissions: {
        [Resource.Users]: { [Action.View]: true },
        [Resource.Teams]: { [Action.View]: true },
        [Resource.Dashboard]: { [Action.View]: true }
      }
    }
  ]

  for (const user of systemUsers) {
    const [existingUser] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, user.email))

    if (existingUser) {
      console.log(`✅ ${user.role} ${user.email} already exists`)
      continue
    }

    const hashedPassword = await hashPassword(user.password)

    const [createdUser] = await db
      .insert(usersTable)
      .values({
        nickname: user.firstName,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        status: user.status
      })
      .returning({ id: usersTable.id })

    await db.insert(authTable).values({
      userId: createdUser.id,
      provider: AuthProvider.Local,
      identifier: user.email,
      passwordHash: hashedPassword
    })

    await db.insert(userRoleTable).values({
      userId: createdUser.id,
      role: user.role
    })

    await rbacRepo.grantInitialUserPermissions(
      createdUser.id,
      user.userPermissions
    )

    console.log(`✅ ${user.role} ${user.email} seeded`)
  }
}

// Test users (User role) - linked to team
const seedTestUsers = async (teamId: string) => {
  const testUsers = [
    {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: 'alyce96@gmail.com', // Use a consistent email for testing
      password: SEED_USER_PASSWORD,
      status: UserStatus.Active,
      membershipStatus: MembershipStatus.Active,
      position: 'Developer',
      userPermissions: getUserDefaultPermissions(),
      memberPermissions: getMemberFullPermissions()
    },
    {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email().toLowerCase(),
      password: SEED_USER_PASSWORD,
      status: UserStatus.Pending,
      membershipStatus: MembershipStatus.Pending,
      position: 'Designer',
      userPermissions: getUserDefaultPermissions(),
      memberPermissions: getMemberDefaultPermissions()
    }
  ]

  for (const user of testUsers) {
    const [existingUser] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, user.email))

    if (existingUser) {
      // Ensure user is linked to team
      const [existingLink] = await db
        .select()
        .from(membershipsTable)
        .where(eq(membershipsTable.userId, existingUser.id))

      if (existingLink) {
        console.log(`✅ user ${user.email} already exists`)
      } else {
        const membership = await teamRepo.createMembership({
          userId: existingUser.id,
          teamId,
          position: user.position,
          status: user.membershipStatus
        })

        await teamRepo.grantInitialMembershipPermissions(
          membership.id,
          user.memberPermissions
        )

        console.log(`✅ Linked ${user.email} to team as ${user.position}`)
      }

      continue
    }

    const hashedPassword = await hashPassword(user.password)

    const [createdUser] = await db
      .insert(usersTable)
      .values({
        nickname: user.firstName,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        status: user.status
      })
      .returning({ id: usersTable.id })

    await db.insert(authTable).values({
      userId: createdUser.id,
      provider: AuthProvider.Local,
      identifier: user.email,
      passwordHash: hashedPassword
    })

    const membership = await teamRepo.createMembership({
      userId: createdUser.id,
      teamId,
      position: user.position,
      status: user.membershipStatus
    })

    await rbacRepo.grantInitialUserPermissions(
      createdUser.id,
      user.userPermissions
    )
    await teamRepo.grantInitialMembershipPermissions(
      membership.id,
      user.memberPermissions
    )

    console.log(`✅ user ${user.email} seeded and linked to team`)
  }
}

// Google OAuth users (no password, no team) - identifier is the Google account id (sub), not email
const seedGoogleUsers = async () => {
  const googleUsers = [
    {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: 'user.google@gmail.com',
      googleId: 'mock-google-id-user-google',
      status: UserStatus.Verified,
      userPermissions: {
        [Resource.Dashboard]: { [Action.Manage]: true }
      }
    }
  ]

  for (const user of googleUsers) {
    const [existingUser] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, user.email))

    if (existingUser) {
      console.log(`✅ Google user ${user.email} already exists`)
      continue
    }

    const [createdUser] = await db
      .insert(usersTable)
      .values({
        nickname: user.firstName,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        status: user.status
      })
      .returning({ id: usersTable.id })

    await db.insert(authTable).values({
      userId: createdUser.id,
      provider: AuthProvider.Google,
      identifier: user.googleId,
      passwordHash: null
    })

    await rbacRepo.grantInitialUserPermissions(
      createdUser.id,
      user.userPermissions
    )

    console.log(`✅ Google user ${user.email} seeded`)
  }
}

const seed = async () => {
  await seedPermissions()
  await seedEmailSenderProfiles()
  await seedSocialLinks()
  await seedSystemUsers()

  if (!isProdEnv()) {
    const { teamId, teamCreators } = await seedTeams()
    await seedTestUsers(teamId)
    await seedTeamCreators(teamCreators)
    await seedGoogleUsers()
  }
}

seed().catch(err => {
  console.error('❌ Failed to seed database:', err)
  process.exit(1)
})
