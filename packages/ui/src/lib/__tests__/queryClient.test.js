import { queryClient } from '../queryClient'

const runFailingQuery = error =>
  queryClient
    .fetchQuery({
      queryKey: ['failing', error],
      queryFn: () => Promise.reject(error)
    })
    .catch(() => {})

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

  describe('when the API rejects a request', () => {
    beforeEach(() => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
    })

    afterEach(() => queryClient.clear())

    it.each([
      ['refresh-token/missing', 400],
      ['refresh-token/expired', 401],
      ['refresh-token/revoked', 401],
      ['refresh-token/invalid', 401]
    ])('opens the login page on %s', async (code, status) => {
      await runFailingQuery(
        Object.assign(new Error('Session ended'), { code, status })
      )

      const url = new URL(window.location.href, 'http://localhost')

      expect(url.pathname).toBe('/login')
      expect(url.searchParams.get('info')).toBe(code)
    })

    it('keeps the page when access is forbidden', async () => {
      await runFailingQuery(
        Object.assign(new Error('Forbidden'), {
          code: 'auth/forbidden',
          status: 403
        })
      )

      expect(window.location.href).toBe('/maps/history')
    })
  })
})
