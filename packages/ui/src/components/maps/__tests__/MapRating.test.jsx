import { resources } from '@smela/i18n/resources'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@ui/tests'

import { MapRating } from '../MapRating'

const en = resources.en.translation

const ratingLabel = count => en.map.rating.replace('{{count}}', String(count))

const renderRating = rating => {
  const { container } = renderWithProviders(<MapRating rating={rating} />)

  return [...container.querySelectorAll('[data-star]')].map(
    star => star.dataset.star
  )
}

describe('MapRating', () => {
  it.each([
    [5, ['full', 'full', 'full', 'full', 'full']],
    [3.5, ['full', 'full', 'full', 'half', 'empty']],
    [0, ['empty', 'empty', 'empty', 'empty', 'empty']]
  ])('draws %s stars', (rating, stars) => {
    expect(renderRating(rating)).toEqual(stars)
  })

  it('renders nothing without a rating', () => {
    const { container } = renderWithProviders(<MapRating rating={null} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('names the rating for screen readers and shows it on hover', async () => {
    const user = userEvent.setup()

    renderWithProviders(<MapRating rating={3.5} />)

    const stars = screen.getByRole('img', { name: ratingLabel(3.5) })

    await user.hover(stars)

    expect(await screen.findByText(ratingLabel(3.5))).toBeInTheDocument()
  })
})
