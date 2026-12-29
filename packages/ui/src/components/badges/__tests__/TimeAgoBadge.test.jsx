import { resources } from '@smela/i18n/resources'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@ui/tests'

import { TimeAgoBadge } from '../TimeAgoBadge'

const en = resources.en.translation

const NOW = new Date('2026-12-04T12:00:00Z')
const ago = seconds => new Date(NOW.getTime() - seconds * 1000)

const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

describe('TimeAgoBadge', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders nothing when date is not provided', () => {
    const { container } = renderWithProviders(<TimeAgoBadge />)

    expect(container).toBeEmptyDOMElement()
  })

  it.each([
    [30, en.timeAgo.justNow],
    [5 * MINUTE, '5m ago'],
    [3 * HOUR, '3h ago'],
    [DAY, en.timeAgo.yesterday],
    [DAY + 23 * HOUR, en.timeAgo.yesterday],
    [2 * DAY, '2d ago'],
    [6 * DAY, '6d ago'],
    [7 * DAY, '1w ago'],
    [25 * DAY, '3w ago'],
    [29 * DAY, '4w ago']
  ])('renders %i seconds ago as "%s"', (seconds, label) => {
    renderWithProviders(<TimeAgoBadge date={ago(seconds)} />)

    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it('renders formatted date when 30 or more days ago', () => {
    renderWithProviders(<TimeAgoBadge date={ago(30 * DAY)} />)

    expect(screen.getByText(/2026/)).toBeInTheDocument()
  })

  it('exposes the exact date as a time element', () => {
    const date = ago(3 * HOUR)

    renderWithProviders(<TimeAgoBadge date={date.toISOString()} />)

    const time = screen.getByText('3h ago')

    expect(time.tagName).toBe('TIME')
    expect(time).toHaveAttribute('dateTime', date.toISOString())
    expect(time).toHaveAttribute('title')
  })
})
