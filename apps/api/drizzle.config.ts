import { config } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

// Bun automatically loads .env.${NODE_ENV} files
// eslint-disable-next-line node/no-process-env
const nodeEnv = process.env.NODE_ENV || 'development'
config({ path: `.env.${nodeEnv}` })

const createDbUrl = () => {
  const {
    POSTGRES_USER,
    POSTGRES_PASSWORD,
    POSTGRES_HOST,
    POSTGRES_PORT = '5432',
    POSTGRES_DB,
    POSTGRES_SSLMODE = 'disable'
    // eslint-disable-next-line node/no-process-env
  } = process.env

  if (!POSTGRES_USER || !POSTGRES_PASSWORD || !POSTGRES_HOST || !POSTGRES_DB) {
    throw new Error('Missing required POSTGRES_* environment variable')
  }

  if (!['disable', 'require'].includes(POSTGRES_SSLMODE)) {
    throw new Error('POSTGRES_SSLMODE must be "disable" or "require"')
  }

  return `postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}?sslmode=${POSTGRES_SSLMODE}`
}

export default defineConfig({
  schema: './src/data/schema',
  out: './src/data/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: createDbUrl()
  },
  casing: 'snake_case',
  verbose: nodeEnv === 'development',
  strict: true
})
