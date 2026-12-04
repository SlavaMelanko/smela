import { z } from 'zod'

export const dbEnvVars = {
  POSTGRES_DEBUG: z.coerce.boolean().default(false),
  POSTGRES_USER: z.string().min(5),
  POSTGRES_PASSWORD: z
    .string()
    .min(8)
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/\d/, 'Password must contain at least one number')
    .regex(
      /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/,
      'Password must contain at least one symbol'
    ),
  POSTGRES_HOST: z.string().min(5).default('localhost'),
  POSTGRES_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
  POSTGRES_DB: z.string().min(5),
  POSTGRES_SSLMODE: z
    .enum(['disable', 'require', 'verify-full'])
    .default('disable'),
  POSTGRES_MAX_CONNECTIONS: z.coerce.number().int().min(1).max(10).default(4)
}

type DbEnv = z.infer<z.ZodObject<typeof dbEnvVars>>

export const createDbUrl = ({
  POSTGRES_USER,
  POSTGRES_PASSWORD,
  POSTGRES_HOST,
  POSTGRES_PORT,
  POSTGRES_DB,
  POSTGRES_SSLMODE
}: DbEnv): string =>
  `postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}?sslmode=${POSTGRES_SSLMODE}`
