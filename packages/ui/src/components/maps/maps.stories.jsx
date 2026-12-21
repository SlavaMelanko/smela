import { MapCard, Maps, MapsSkeleton, toMaps } from '.'
import {
  mapsResponse,
  singleImageMap,
  unratedWorkshopMap,
  workshopMap
} from './maps.mock'

// Matches the content width of UserLayout's <main>
const withContentContainer = Story => (
  <div className='mx-auto w-full max-w-7xl'>
    <Story />
  </div>
)

const withCardContainer = Story => (
  <div className='mx-auto w-full max-w-sm'>
    <Story />
  </div>
)

export default {
  title: 'Components/Maps',
  parameters: { layout: 'padded' }
}

export const Empty = {
  decorators: [
    Story => (
      <div className='w-full'>
        <Story />
      </div>
    )
  ],
  render: () => <Maps maps={[]} />
}

export const Loading = {
  decorators: [withContentContainer],
  render: () => <MapsSkeleton />
}

export const Carousel = {
  decorators: [withCardContainer],
  render: () => <MapCard map={workshopMap} />
}

export const SingleImage = {
  decorators: [withCardContainer],
  render: () => <MapCard map={singleImageMap} />
}

export const Unrated = {
  decorators: [withCardContainer],
  render: () => <MapCard map={unratedWorkshopMap} />
}

export const Grid = {
  decorators: [withContentContainer],
  render: () => <Maps maps={toMaps(mapsResponse)} />
}
