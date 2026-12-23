import { fireEvent, screen } from '@testing-library/react'
import { renderWithProviders } from '@ui/tests'

import { MapCard } from '../MapCard'
import { workshopMap } from '../maps.mock'

const failImage = url =>
  fireEvent.error(document.querySelector(`img[src='${url}']`))

describe('MapCard', () => {
  it('leaves out images that fail to load, down to the map letters', () => {
    const [first, second, third] = workshopMap.imageUrls

    renderWithProviders(<MapCard map={workshopMap} />)
    expect(screen.getByText('1 / 3')).toBeInTheDocument()

    failImage(second)
    expect(screen.getByText('1 / 2')).toBeInTheDocument()

    failImage(first)
    expect(screen.queryByText('1 / 2')).not.toBeInTheDocument()

    failImage(third)
    expect(screen.getByText('BAS')).toBeInTheDocument()
  })
})
