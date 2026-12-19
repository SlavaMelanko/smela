import { renderWithProviders } from '@ui/tests'

import { toMatches } from '../adapter'
import { MatchCardView, matchElementId } from '../match'
import { Matches } from '../Matches'
import { matchesFeed } from '../matches.mock'

const matches = toMatches(matchesFeed, null)
const [, focused] = matches

describe('Matches', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView.mockClear()
  })

  it('scrolls to, expands and highlights the focused match', () => {
    const { container } = renderWithProviders(
      <Matches
        matches={matches}
        view={MatchCardView.Minimal}
        focusedMatchId={focused.id}
      />
    )

    const item = container.querySelector(`#${matchElementId(focused.id)}`)

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1)
    expect(Element.prototype.scrollIntoView.mock.contexts[0]).toBe(item)
    expect(item.querySelector('.ring-primary')).not.toBeNull()

    // Only the focused card starts expanded
    const openCards = container.querySelectorAll(
      '[data-slot="collapsible"][data-open]'
    )

    expect(openCards).toHaveLength(1)
    expect(item.contains(openCards[0])).toBe(true)
  })

  it('does not scroll without a focused match', () => {
    renderWithProviders(
      <Matches matches={matches} view={MatchCardView.Minimal} />
    )

    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled()
  })
})
