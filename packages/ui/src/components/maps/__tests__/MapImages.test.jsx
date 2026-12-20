import { resources } from '@smela/i18n/resources'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@ui/tests'

import { MapImages } from '../MapImages'

const en = resources.en.translation

const imageUrls = ['https://img/1', 'https://img/2', 'https://img/3']

describe('MapImages', () => {
  it('labels every image with its position', () => {
    renderWithProviders(<MapImages imageUrls={imageUrls} />)

    expect(
      screen
        .getAllByRole('group')
        .map(slide => slide.getAttribute('aria-label'))
    ).toEqual(['1 of 3', '2 of 3', '3 of 3'])
  })

  it('loads only the end images before they are scrolled to', () => {
    const { container } = renderWithProviders(
      <MapImages imageUrls={imageUrls} />
    )

    expect(
      [...container.querySelectorAll('img')].map(img =>
        img.getAttribute('loading')
      )
    ).toEqual(['eager', 'lazy', 'eager'])
  })

  it('keeps both buttons enabled, since they wrap around', () => {
    renderWithProviders(<MapImages imageUrls={imageUrls} />)

    expect(
      screen.getByRole('button', { name: en.map.images.previous })
    ).toBeEnabled()

    expect(
      screen.getByRole('button', { name: en.map.images.next })
    ).toBeEnabled()
  })
})
