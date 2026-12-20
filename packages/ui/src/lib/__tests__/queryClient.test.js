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
})
