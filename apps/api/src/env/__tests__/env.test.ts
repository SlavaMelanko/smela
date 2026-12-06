import {
  afterEach,
  beforeEach,
  describe,
  expect,
  mock,
  spyOn,
  test
} from 'bun:test'

import { validateEnvVars } from '../env'

describe('validateEnvVars', () => {
  // eslint-disable-next-line ts/unbound-method
  const originalExit = process.exit
  let consoleErrorSpy: ReturnType<typeof spyOn>
  let processExitMock: ReturnType<typeof mock>

  const edgeSecret = 'e'.repeat(32)

  const createBaseEnv = (nodeEnv: string = 'development'): typeof Bun.env => ({
    NODE_ENV: nodeEnv,
    POSTGRES_USER: 'testuser',
    POSTGRES_PASSWORD: 'TestPass123!',
    POSTGRES_HOST: 'localhost',
    POSTGRES_PORT: '5432',
    POSTGRES_DB: 'test_db',
    JWT_SECRET: 'test-jwt-secret-key-min-32-chars',
    CAPTCHA_SECRET_KEY: '1234567890123456789012345678901234567890',
    GOOGLE_CLIENT_ID: 'test-google-client-id',
    GOOGLE_CLIENT_SECRET: 'test-google-client-secret',
    GOOGLE_REDIRECT_URI: 'http://localhost:3000/api/v1/auth/google/callback'
  })

  beforeEach(() => {
    consoleErrorSpy = spyOn(console, 'error').mockImplementation((...args) => {
      // eslint-disable-next-line no-console
      console.log(...args)
    })
    processExitMock = mock(() => {})
    process.exit = processExitMock as never
  })

  afterEach(() => {
    process.exit = originalExit
    consoleErrorSpy.mockRestore()
  })

  // Undefined value removes the field
  const expectInvalidField = (field: string, value: string | undefined) => {
    const invalidEnv = { ...createBaseEnv() }
    if (value === undefined) {
      delete invalidEnv[field]
    } else {
      invalidEnv[field] = value
    }

    validateEnvVars(invalidEnv)
    expect(processExitMock).toHaveBeenCalledWith(1)
  }

  test('applies default values across all environments', () => {
    const devEnv = validateEnvVars(createBaseEnv('development'))
    const testEnv = validateEnvVars(createBaseEnv('test'))

    // Core defaults
    expect(devEnv.NODE_ENV).toBe('development')
    expect(testEnv.NODE_ENV).toBe('test')
    expect(devEnv.LOG_LEVEL).toBe('info')
    expect(testEnv.LOG_LEVEL).toBe('info')

    // Database defaults
    expect(devEnv.POSTGRES_MAX_CONNECTIONS).toBe(4)
    expect(testEnv.POSTGRES_MAX_CONNECTIONS).toBe(4)

    // Network defaults
    expect(devEnv.JWT_EXPIRATION).toBe(900)
    expect(devEnv.COOKIE_REFRESH_TOKEN_NAME).toBe('refresh-token')
    expect(devEnv.COOKIE_REFRESH_TOKEN_EXPIRATION).toBe(86400)
    expect(devEnv.BE_BASE_URL).toBe('http://localhost:3000')
    expect(devEnv.FE_USER_URL).toBe('http://localhost:5173')
    expect(devEnv.FE_ADMIN_URL).toBe('http://localhost:5175')

    // Company defaults
    expect(devEnv.COMPANY_NAME).toBe('SMELA')

    // POSTGRES_URL construction
    expect(devEnv.POSTGRES_URL).toBe(
      'postgresql://testuser:TestPass123!@localhost:5432/test_db?sslmode=disable'
    )
  })

  test('overrides defaults with custom values', () => {
    const customEnv = {
      ...createBaseEnv('development'),
      LOG_LEVEL: 'debug',
      POSTGRES_MAX_CONNECTIONS: '5',
      JWT_EXPIRATION: '3600',
      COOKIE_REFRESH_TOKEN_NAME: 'custom-token',
      BE_BASE_URL: 'http://localhost:8000',
      COMPANY_NAME: 'CustomCompany'
    }

    const env = validateEnvVars(customEnv)

    expect(env.LOG_LEVEL).toBe('debug')
    expect(env.POSTGRES_MAX_CONNECTIONS).toBe(5)
    expect(env.JWT_EXPIRATION).toBe(3600)
    expect(env.COOKIE_REFRESH_TOKEN_NAME).toBe('custom-token')
    expect(env.BE_BASE_URL).toBe('http://localhost:8000')
    expect(env.COMPANY_NAME).toBe('CustomCompany')
  })

  test('leaves ALLOWED_ORIGINS optional in dev and test', () => {
    const devEnv = validateEnvVars(createBaseEnv('development'))
    const testEnv = validateEnvVars(createBaseEnv('test'))

    expect(devEnv.ALLOWED_ORIGINS).toBeUndefined()
    expect(testEnv.ALLOWED_ORIGINS).toBeUndefined()
    expect(processExitMock).not.toHaveBeenCalled()

    // Should also work with NODE_ENV undefined (defaults to development)
    const envWithoutNodeEnv = createBaseEnv()
    delete envWithoutNodeEnv.NODE_ENV
    const defaultEnv = validateEnvVars(envWithoutNodeEnv)

    expect(defaultEnv.NODE_ENV).toBe('development')
    expect(defaultEnv.ALLOWED_ORIGINS).toBeUndefined()
  })

  test('requires ALLOWED_ORIGINS in staging and production', () => {
    // Valid cases
    const stagingEnv = {
      ...createBaseEnv('staging'),
      ALLOWED_ORIGINS: 'https://staging.example.com',
      EMAIL_RESEND_API_KEY: 'test-resend-key',
      EDGE_SECRET: edgeSecret
    }
    const prodEnv = {
      ...createBaseEnv('production'),
      ALLOWED_ORIGINS: 'https://example.com,https://www.example.com',
      EMAIL_RESEND_API_KEY: 'test-resend-key',
      EDGE_SECRET: edgeSecret
    }

    const validStaging = validateEnvVars(stagingEnv)
    const validProduction = validateEnvVars(prodEnv)

    expect(validStaging.ALLOWED_ORIGINS).toBe('https://staging.example.com')
    expect(validProduction.ALLOWED_ORIGINS).toBe(
      'https://example.com,https://www.example.com'
    )

    // Invalid cases - missing ALLOWED_ORIGINS
    validateEnvVars(createBaseEnv('staging'))
    expect(processExitMock).toHaveBeenCalledWith(1)

    processExitMock.mockClear()
    validateEnvVars(createBaseEnv('production'))
    expect(processExitMock).toHaveBeenCalledWith(1)

    // Invalid cases - empty ALLOWED_ORIGINS
    processExitMock.mockClear()
    validateEnvVars({ ...createBaseEnv('staging'), ALLOWED_ORIGINS: '   ' })
    expect(processExitMock).toHaveBeenCalledWith(1)
  })

  test('defaults refresh token lifetime to 30 days in production only', () => {
    const remoteEnv = {
      ALLOWED_ORIGINS: 'https://example.com',
      EMAIL_RESEND_API_KEY: 'test-key',
      EDGE_SECRET: edgeSecret
    }

    const prodEnv = validateEnvVars({
      ...createBaseEnv('production'),
      ...remoteEnv
    })
    const stagingEnv = validateEnvVars({
      ...createBaseEnv('staging'),
      ...remoteEnv
    })

    expect(prodEnv.COOKIE_REFRESH_TOKEN_EXPIRATION).toBe(2592000)
    expect(stagingEnv.COOKIE_REFRESH_TOKEN_EXPIRATION).toBe(86400)
  })

  test('requires EMAIL_RESEND_API_KEY in staging and production', () => {
    // Should work without EMAIL_RESEND_API_KEY in development
    const devEnv = validateEnvVars(createBaseEnv('development'))
    expect(devEnv.EMAIL_RESEND_API_KEY).toBeUndefined()
    expect(processExitMock).not.toHaveBeenCalled()

    // Should work without EMAIL_RESEND_API_KEY in test
    processExitMock.mockClear()
    const testEnv = validateEnvVars(createBaseEnv('test'))
    expect(testEnv.EMAIL_RESEND_API_KEY).toBeUndefined()
    expect(processExitMock).not.toHaveBeenCalled()

    // Should fail without EMAIL_RESEND_API_KEY in staging
    processExitMock.mockClear()
    validateEnvVars({
      ...createBaseEnv('staging'),
      ALLOWED_ORIGINS: 'https://staging.example.com',
      EDGE_SECRET: edgeSecret
    })
    expect(processExitMock).toHaveBeenCalledWith(1)

    // Should fail without EMAIL_RESEND_API_KEY in production
    processExitMock.mockClear()
    validateEnvVars({
      ...createBaseEnv('production'),
      ALLOWED_ORIGINS: 'https://example.com',
      EDGE_SECRET: edgeSecret
    })
    expect(processExitMock).toHaveBeenCalledWith(1)

    // Should work with EMAIL_RESEND_API_KEY in staging
    processExitMock.mockClear()
    const validStagingEnv = validateEnvVars({
      ...createBaseEnv('staging'),
      ALLOWED_ORIGINS: 'https://staging.example.com',
      EMAIL_RESEND_API_KEY: 'test-key',
      EDGE_SECRET: edgeSecret
    })
    expect(validStagingEnv.EMAIL_RESEND_API_KEY).toBe('test-key')
    expect(processExitMock).not.toHaveBeenCalled()

    // Should work with EMAIL_RESEND_API_KEY in production
    processExitMock.mockClear()
    const validProdEnv = validateEnvVars({
      ...createBaseEnv('production'),
      ALLOWED_ORIGINS: 'https://example.com',
      EMAIL_RESEND_API_KEY: 'test-key',
      EDGE_SECRET: edgeSecret
    })
    expect(validProdEnv.EMAIL_RESEND_API_KEY).toBe('test-key')
    expect(processExitMock).not.toHaveBeenCalled()
  })

  test('requires EDGE_SECRET in staging and production only', () => {
    const remoteEnv = {
      ALLOWED_ORIGINS: 'https://example.com',
      EMAIL_RESEND_API_KEY: 'test-key'
    }

    const devEnv = validateEnvVars(createBaseEnv('development'))
    expect(devEnv.EDGE_SECRET).toBeUndefined()
    expect(processExitMock).not.toHaveBeenCalled()

    validateEnvVars({ ...createBaseEnv('staging'), ...remoteEnv })
    expect(processExitMock).toHaveBeenCalledWith(1)

    processExitMock.mockClear()
    validateEnvVars({ ...createBaseEnv('production'), ...remoteEnv })
    expect(processExitMock).toHaveBeenCalledWith(1)

    processExitMock.mockClear()
    const prodEnv = validateEnvVars({
      ...createBaseEnv('production'),
      ...remoteEnv,
      EDGE_SECRET: edgeSecret
    })
    expect(prodEnv.EDGE_SECRET).toBe(edgeSecret)
    expect(processExitMock).not.toHaveBeenCalled()
  })

  test.each([
    { value: `${'e'.repeat(32)} `, desc: 'trailing space' },
    { value: `e e${'e'.repeat(32)}`, desc: 'inner space' },
    { value: `${'e'.repeat(32)}\n`, desc: 'newline' }
  ])('rejects EDGE_SECRET with $desc', ({ value }) =>
    expectInvalidField('EDGE_SECRET', value)
  )

  test.each([
    { field: 'POSTGRES_USER', value: undefined, desc: 'missing user' },
    { field: 'POSTGRES_USER', value: 'usr', desc: 'user too short' },
    { field: 'POSTGRES_PASSWORD', value: undefined, desc: 'missing password' },
    { field: 'POSTGRES_DB', value: undefined, desc: 'missing database' },
    { field: 'POSTGRES_HOST', value: 'host', desc: 'host too short' },
    {
      field: 'POSTGRES_MAX_CONNECTIONS',
      value: '15',
      desc: 'max connections exceeded'
    }
  ])('rejects database field: $desc', ({ field, value }) =>
    expectInvalidField(field, value)
  )

  test.each([
    { value: 'Short1!', desc: 'too short' },
    { value: 'UPPERCASE123!', desc: 'no lowercase' },
    { value: 'lowercase123!', desc: 'no uppercase' },
    { value: 'NoNumbers!', desc: 'no numbers' },
    { value: 'NoSymbols123', desc: 'no symbols' }
  ])('rejects database password: $desc', ({ value }) =>
    expectInvalidField('POSTGRES_PASSWORD', value)
  )

  test.each([
    { field: 'JWT_SECRET', value: undefined, desc: 'missing JWT secret' },
    { field: 'JWT_SECRET', value: 'short', desc: 'JWT secret too short' },
    {
      field: 'JWT_SECRET',
      value: 'a'.repeat(31),
      desc: 'JWT secret below 256 bits'
    },
    { field: 'NODE_ENV', value: 'invalid-env', desc: 'invalid NODE_ENV' },
    { field: 'LOG_LEVEL', value: 'invalid-level', desc: 'invalid LOG_LEVEL' },
    {
      field: 'CAPTCHA_SECRET_KEY',
      value: 'invalid-format',
      desc: 'invalid CAPTCHA format'
    }
  ])('rejects required field: $desc', ({ field, value }) =>
    expectInvalidField(field, value)
  )

  test('accepts JWT_SECRET_PREVIOUS as optional and rejects a short one', () => {
    // Should work without JWT_SECRET_PREVIOUS (optional)
    const envWithoutPrevious = validateEnvVars(createBaseEnv())
    expect(envWithoutPrevious.JWT_SECRET_PREVIOUS).toBeUndefined()
    expect(processExitMock).not.toHaveBeenCalled()

    // Should work with valid JWT_SECRET_PREVIOUS
    processExitMock.mockClear()
    const envWithPrevious = validateEnvVars({
      ...createBaseEnv(),
      JWT_SECRET_PREVIOUS: 'previous-secret-key-min-32-chars'
    })
    expect(envWithPrevious.JWT_SECRET_PREVIOUS).toBe(
      'previous-secret-key-min-32-chars'
    )
    expect(processExitMock).not.toHaveBeenCalled()

    // Should fail with too short JWT_SECRET_PREVIOUS
    processExitMock.mockClear()
    validateEnvVars({
      ...createBaseEnv(),
      JWT_SECRET_PREVIOUS: 'short'
    })
    expect(processExitMock).toHaveBeenCalledWith(1)
  })
})
