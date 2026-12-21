// Client-side form validation (UX only, not the enforced boundary).
// Server-side counterpart: apps/api/src/routes/rules.ts
import { z } from 'zod'

import { allUserStatuses } from '../types/index.js'
import {
  DescriptionConstraint,
  EmailConstraint,
  isHttpsUrl,
  NameConstraint,
  NicknameConstraint,
  PasswordConstraint,
  PositionConstraint,
  SvgConstraint,
  WebsiteConstraint
} from './constants'

// Counts for limit messages, keyed by message. Zod issues reach the form with
// the message only, so the count travels separately to pick the plural form
export const messageCounts = {}

const withCount = (message, count) => {
  messageCounts[message] = { count }

  return message
}

// Arguments for zod's .min() / .max(): the limit and its message
const minLength = (constraint, message) => [
  constraint.MIN_LENGTH,
  withCount(message, constraint.MIN_LENGTH)
]

const maxLength = (constraint, message) => [
  constraint.MAX_LENGTH,
  withCount(message, constraint.MAX_LENGTH)
]

const requiredStr = errorMessage => z.string().trim().nonempty(errorMessage)

const optionalStr = () =>
  z
    .string()
    .trim()
    .transform(v => v || undefined)
    .pipe(z.string().optional())

const name = field => ({
  required: requiredStr(`${field}.error.required`)
    .min(...minLength(NameConstraint, `${field}.error.min`))
    .max(...maxLength(NameConstraint, `${field}.error.max`)),

  // Empty input becomes null so edit forms can clear the name
  optional: z
    .string()
    .trim()
    .transform(value => value || null)
    .pipe(
      z
        .string()
        .min(...minLength(NameConstraint, `${field}.error.min`))
        .max(...maxLength(NameConstraint, `${field}.error.max`))
        .nullable()
    )
})

export const nickname = requiredStr('nickname.error.required')
  .min(...minLength(NicknameConstraint, 'nickname.error.min'))
  .max(...maxLength(NicknameConstraint, 'nickname.error.max'))

export const firstName = name('firstName')

export const lastName = name('lastName')

export const email = {
  new: requiredStr('email.error.required')
    .max(...maxLength(EmailConstraint, 'email.error.max'))
    .regex(EmailConstraint.STANDARD, 'email.error.format')
}

export const captcha = requiredStr('captcha.error')

export const password = {
  new: requiredStr('password.error.required')
    .min(...minLength(PasswordConstraint, 'password.error.min'))
    .max(...maxLength(PasswordConstraint, 'password.error.max'))
    .regex(PasswordConstraint.STRONG, 'password.error.strong')
}

export const url = {
  optional: optionalStr()
    .refine(
      value => value === undefined || isHttpsUrl(value),
      'url.error.format'
    )
    .refine(
      value =>
        value === undefined || value.length <= WebsiteConstraint.MAX_LENGTH,
      withCount('url.error.max', WebsiteConstraint.MAX_LENGTH)
    ),

  required: requiredStr('url.error.required')
    .max(...maxLength(WebsiteConstraint, 'url.error.max'))
    .refine(isHttpsUrl, 'url.error.format')
}

export const svg = requiredStr('svg.error.required').max(
  ...maxLength(SvgConstraint, 'svg.error.max')
)

export const displayName = requiredStr('name.error.required')
  .min(...minLength(NameConstraint, 'name.error.min'))
  .max(...maxLength(NameConstraint, 'name.error.max'))

export const description = optionalStr().refine(
  value =>
    value === undefined || value.length <= DescriptionConstraint.MAX_LENGTH,
  withCount('description.error.max', DescriptionConstraint.MAX_LENGTH)
)

export const position = optionalStr().refine(
  value => !value || value.length <= PositionConstraint.MAX_LENGTH,
  withCount('position.error.max', PositionConstraint.MAX_LENGTH)
)

export const status = requiredStr('status.error.required').refine(
  value => allUserStatuses.includes(value),
  'status.error.invalid'
)

export const permissions = z
  .record(z.string(), z.record(z.string(), z.boolean()))
  .optional()
