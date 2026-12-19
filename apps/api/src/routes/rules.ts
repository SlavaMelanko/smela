// Server-side request validation (the enforced boundary).
// Client-side counterpart: packages/ui/src/lib/validation/rules.js
import {
  DescriptionConstraint,
  EmailConstraint,
  isHttpsUrl,
  NameConstraint,
  NicknameConstraint,
  PasswordConstraint,
  PositionConstraint,
  SessionLinkConstraint,
  SvgConstraint,
  WebsiteConstraint
} from '@smela/contracts'
import { z } from 'zod'

import type { SupportedLocale, Theme } from '@/services/email'
import type { PermissionsInput, Resource } from '@/types'

import { TOKEN_LENGTH } from '@/security/token'
import { EmailSenderType } from '@/services/email'
import {
  getAdminBasePermissions,
  getMemberFullPermissions,
  Role,
  UserStatus
} from '@/types'

const resourcePermissions = z
  .object({
    view: z
      .boolean()
      .nullish()
      .transform(v => v ?? false),
    manage: z
      .boolean()
      .nullish()
      .transform(v => v ?? false)
  })
  .optional()

// Accepts only the resources present in the given preset
const buildPermissionsSchema = (preset: PermissionsInput) =>
  z
    .object(
      Object.fromEntries(
        Object.keys(preset).map(r => [r, resourcePermissions])
      ) as Record<Resource, typeof resourcePermissions>
    )
    .strict()
    .refine(data => Object.values(data).some(v => v !== undefined), {
      message: 'At least one resource must be specified'
    })

// Postgres returns UUIDs in lowercase, so a lowercase input compares equal to stored IDs
const uuid = z.uuid().transform(id => id.toLowerCase())

const normalizeEmail = (email: string): string => email.trim().toLowerCase()

const email = z
  .string()
  .transform(normalizeEmail)
  .pipe(z.string().max(EmailConstraint.MAX_LENGTH))
  .refine(value => EmailConstraint.STANDARD.test(value), {
    message: 'Invalid email'
  })

const displayName = z
  .string()
  .trim()
  .min(NameConstraint.MIN_LENGTH)
  .max(NameConstraint.MAX_LENGTH)

const description = z.string().trim().max(DescriptionConstraint.MAX_LENGTH)

const httpsUrl = z
  .string()
  .max(WebsiteConstraint.MAX_LENGTH)
  .refine(isHttpsUrl, 'Invalid URL')

export const rules = {
  user: {
    id: uuid,

    email,

    password: z
      .string()
      .min(PasswordConstraint.MIN_LENGTH)
      .max(PasswordConstraint.MAX_LENGTH)
      .regex(PasswordConstraint.STRONG, {
        message:
          'Minimum eight characters, at least one letter, one number and one special character'
      }),

    nickname: z
      .string()
      .trim()
      .min(NicknameConstraint.MIN_LENGTH)
      .max(NicknameConstraint.MAX_LENGTH),
    // Required by default: consumers add .optional() to allow omitting
    // and .nullish() to also allow clearing
    name: displayName,

    role: z.enum(Role),
    status: z.enum(UserStatus)
  },

  token: {
    oneTime: z
      .string()
      .length(
        TOKEN_LENGTH,
        `Token must be exactly ${TOKEN_LENGTH} characters long`
      )
  },

  captcha: {
    token: z
      .string()
      .min(1, 'reCAPTCHA token is required')
      .min(20, 'reCAPTCHA token is too short')
      .max(10_000, 'reCAPTCHA token is too long')
      .regex(/^[\w-]+$/, 'reCAPTCHA token contains invalid characters')
  },

  pagination: {
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(25)
  },

  preferences: {
    locale: z.enum(['en', 'uk'] satisfies SupportedLocale[]).default('en'),
    theme: z.enum(['light', 'dark'] satisfies Theme[]).default('light')
  },

  team: {
    id: uuid,
    name: displayName,
    website: httpsUrl,
    description,
    position: z.string().trim().max(PositionConstraint.MAX_LENGTH),
    search: z.string().trim().max(100)
  },

  session: {
    id: uuid,
    linkId: uuid,
    linkTitle: z
      .string()
      .trim()
      .min(1)
      .max(SessionLinkConstraint.TITLE_MAX_LENGTH),
    linkUrl: z
      .string()
      .trim()
      .max(SessionLinkConstraint.URL_MAX_LENGTH)
      .refine(isHttpsUrl, 'Invalid URL')
  },

  emailSenderProfile: {
    profile: z.enum(EmailSenderType),
    email,
    name: displayName,
    description
  },

  socialLink: {
    id: uuid,
    name: displayName,
    url: httpsUrl,
    svg: z
      .string()
      .trim()
      .min(SvgConstraint.MIN_LENGTH)
      .max(SvgConstraint.MAX_LENGTH)
  },

  userFilter: {
    search: z.string().trim(),

    statuses: z
      .string()
      .transform(val => val.split(','))
      .pipe(z.array(z.enum(UserStatus))),

    roles: z
      .string()
      .transform(val => val.split(','))
      .pipe(z.array(z.enum(Role)))
  },

  // Each schema rejects resources its holder can't have, e.g. dashboard on a team membership
  permissions: {
    admin: buildPermissionsSchema(getAdminBasePermissions()),
    member: buildPermissionsSchema(getMemberFullPermissions())
  }
}
