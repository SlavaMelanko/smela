import { queryClient } from '../queryClient'

const runFailingMutation = meta =>
  queryClient
    .getMutationCache()
    .build(queryClient, {
      mutationFn: () => Promise.reject(new Error('Failed to fetch')),
      meta
    })
    .execute()
    .catch(() => {})

describe('queryClient', () => {
  beforeEach(() => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    vi.stubGlobal('location', {
      href: '/maps/history',
      pathname: '/maps/history'
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('opens the network error page when a mutation fails offline', async () => {
    await runFailingMutation()

    expect(window.location.href).toContain('/errors/network')
  })

  it('keeps the page when a silent mutation fails', async () => {
    await runFailingMutation({ silent: true })

    expect(window.location.href).toBe('/maps/history')
  })

  it.each([
    'refresh-token/missing',
    'refresh-token/invalid',
    'refresh-token/expired',
    'refresh-token/revoked'
  ])('opens the login page when a query fails with %s', async code => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)

    const error = Object.assign(new Error('Session ended'), {
      code,
      status: 401
    })

    await queryClient
      .fetchQuery({
        queryKey: ['session-ended', code],
        queryFn: () => Promise.reject(error)
      })
      .catch(() => {})

    const url = new URL(window.location.href, 'http://localhost')

    expect(url.pathname).toBe('/login')
    expect(url.searchParams.get('info')).toBe(code)
  })
})
