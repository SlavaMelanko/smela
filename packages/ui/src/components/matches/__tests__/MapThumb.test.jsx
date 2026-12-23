import { fireEvent, render, screen } from '@testing-library/react'

import { MapThumb } from '../MatchHeader/MapThumb'

describe('MapThumb', () => {
  it('shows the map letters when the image fails to load', () => {
    const map = { id: 'de_basalt', name: 'Basalt', imageUrl: 'https://img/1' }
    const { container } = render(<MapThumb map={map} />)

    fireEvent.error(container.querySelector('img'))

    expect(screen.getByText('BAS')).toBeInTheDocument()
  })
})
