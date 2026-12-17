import { act, renderHook } from '@testing-library/react'

import { useSpinDelay } from '../useSpinDelay'

const render = isLoading =>
  renderHook(({ isLoading }) => useSpinDelay(isLoading), {
    initialProps: { isLoading }
  })

const advance = ms => act(() => vi.advanceTimersByTime(ms))

describe('useSpinDelay', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('never shows the spinner when loading ends before the delay', () => {
    const { result, rerender } = render(true)

    advance(300)
    rerender({ isLoading: false })
    advance(1000)

    expect(result.current).toBe(false)
  })

  it('shows the spinner once the delay passes', () => {
    const { result } = render(true)

    advance(499)
    expect(result.current).toBe(false)

    advance(1)
    expect(result.current).toBe(true)
  })

  it('keeps the spinner for the min duration when loading ends right after it shows', () => {
    const { result, rerender } = render(true)

    advance(550)
    rerender({ isLoading: false })

    advance(149)
    expect(result.current).toBe(true)

    advance(1)
    expect(result.current).toBe(false)
  })

  it('hides the spinner right away when it was shown longer than the min duration', () => {
    const { result, rerender } = render(true)

    advance(1000)
    rerender({ isLoading: false })
    advance(0)

    expect(result.current).toBe(false)
  })
})
