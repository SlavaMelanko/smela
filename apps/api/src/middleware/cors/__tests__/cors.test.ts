import { afterEach, describe, expect, it } from 'bun:test'
import { Hono } from 'hono'

import { ModuleMocker } from '@/__tests__'
import { env } from '@/env'

import { dev, fallback, stagingAndProd, test } from '../env'

const buildApp = (middleware: ReturnType<typeof dev>) => {
  const app = new Hono()
  app.use('*', middleware)
  app.get('/test', c => c.json({ success: true }))

  return app
}

const allowOrigin = async (app: Hono, origin: string) =>
  (await app.request('/test', { headers: { Origin: origin } })).headers.get(
    'Access-Control-Allow-Origin'
  )

describe('cors', () => {
  describe('dev', () => {
    const app = new Hono()
    app.use('*', dev())
    app.get('/test', c => c.json({ success: true }))

    it('allows localhost origins', async () => {
      const allowedOrigins = [
        'http://localhost:3000',
        'http://127.0.0.1:5173',
        'https://localhost:8080'
      ]

      for (const origin of allowedOrigins) {
        const response = await app.request('/test', {
          headers: { Origin: origin }
        })

        expect(response.headers.get('Access-Control-Allow-Origin')).toBe(origin)
        expect(response.headers.get('Access-Control-Allow-Credentials')).toBe(
          'true'
        )
      }
    })

    it('rejects non-localhost origins', async () => {
      const response = await app.request('/test', {
        headers: { Origin: 'https://example.com' }
      })

      expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull()
    })

    it('rejects malformed origins', async () => {
      const response = await app.request('/test', {
        headers: { Origin: 'not a url' }
      })

      expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull()
    })

    it('allows any origin when Origin header is missing', async () => {
      const response = await app.request('/test')

      expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
    })

    it('answers preflight requests', async () => {
      const response = await app.request('/test', {
        method: 'OPTIONS',
        headers: {
          Origin: 'http://localhost:3000',
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Content-Type'
        }
      })

      expect(response.headers.get('Access-Control-Allow-Origin')).toBe(
        'http://localhost:3000'
      )
      expect(response.headers.get('Access-Control-Allow-Methods')).toContain(
        'POST'
      )
      expect(response.headers.get('Access-Control-Max-Age')).toBe('600')
    })
  })

  describe('test', () => {
    const app = new Hono()
    app.use('*', test())
    app.get('/test', c => c.json({ success: true }))

    it('allows all origins without credentials', async () => {
      const response = await app.request('/test', {
        headers: { Origin: 'https://any-domain.com' }
      })

      expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
      expect(
        response.headers.get('Access-Control-Allow-Credentials')
      ).toBeNull()
    })
  })
})

describe('cors in staging and production', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const mockAllowedOrigins = async (allowedOrigins?: string) => {
    await moduleMocker.mock('@/env', () => ({
      env: { ...env, ALLOWED_ORIGINS: allowedOrigins }
    }))
  }

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('throws when ALLOWED_ORIGINS is not configured', async () => {
    await mockAllowedOrigins(undefined)

    expect(() => stagingAndProd()).toThrow('ALLOWED_ORIGINS')
  })

  it('allows only configured HTTPS origins, with normalization', async () => {
    await mockAllowedOrigins('https://app.smela.me, HTTPS://Admin.smela.me/')
    const app = buildApp(stagingAndProd())

    expect(await allowOrigin(app, 'https://app.smela.me')).toBe(
      'https://app.smela.me'
    )
    expect(await allowOrigin(app, 'https://admin.smela.me')).toBe(
      'https://admin.smela.me'
    )
    expect(await allowOrigin(app, 'https://evil.com')).toBeNull()
  })

  it('rejects non-HTTPS and malformed origins', async () => {
    await mockAllowedOrigins('https://app.smela.me,http://plain.smela.me')
    const app = buildApp(stagingAndProd())

    expect(await allowOrigin(app, 'http://plain.smela.me')).toBeNull()
    expect(await allowOrigin(app, 'not a url')).toBeNull()
  })

  it('sends no CORS headers when Origin header is missing', async () => {
    await mockAllowedOrigins('https://app.smela.me')
    const response = await buildApp(stagingAndProd()).request('/test')

    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull()
  })

  it('caches preflight for one hour with credentials', async () => {
    await mockAllowedOrigins('https://app.smela.me')
    const response = await buildApp(stagingAndProd()).request('/test', {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://app.smela.me',
        'Access-Control-Request-Method': 'POST'
      }
    })

    expect(response.headers.get('Access-Control-Max-Age')).toBe('3600')
    expect(response.headers.get('Access-Control-Allow-Credentials')).toBe(
      'true'
    )
  })
})

describe('fallback cors', () => {
  it('denies every origin', async () => {
    const app = buildApp(fallback())

    expect(await allowOrigin(app, 'http://localhost:3000')).toBeNull()
  })
})

describe('cors selection by environment', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  const loadCorsFor = async (nodeEnv: string) => {
    await moduleMocker.mock('@/env', () => ({
      env: { ...env, ALLOWED_ORIGINS: 'https://app.smela.me' },
      isTestEnv: () => nodeEnv === 'test',
      isDevEnv: () => nodeEnv === 'development',
      isStagingOrProdEnv: () => nodeEnv === 'production'
    }))

    const { cors } = await import(`../index?${nodeEnv}`)

    return buildApp(cors)
  }

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('allows any origin in test', async () => {
    expect(await allowOrigin(await loadCorsFor('test'), 'https://x.com')).toBe(
      '*'
    )
  })

  it('allows only localhost in development', async () => {
    const app = await loadCorsFor('development')

    expect(await allowOrigin(app, 'http://localhost:3000')).toBe(
      'http://localhost:3000'
    )
    expect(await allowOrigin(app, 'https://x.com')).toBeNull()
  })

  it('allows only configured origins in production', async () => {
    const app = await loadCorsFor('production')

    expect(await allowOrigin(app, 'https://app.smela.me')).toBe(
      'https://app.smela.me'
    )
    expect(await allowOrigin(app, 'http://localhost:3000')).toBeNull()
  })

  it('denies every origin for an unknown environment', async () => {
    const app = await loadCorsFor('unknown')

    expect(await allowOrigin(app, 'http://localhost:3000')).toBeNull()
  })
})
