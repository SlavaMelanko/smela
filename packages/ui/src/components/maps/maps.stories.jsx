import { MapCard, Maps, MapsSkeleton } from '.'
import { mapsList, unratedWorkshopMap, workshopMap } from './maps.mock'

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
  render: () => <MapsSkeleton />
}

export const Workshop = {
  decorators: [withCardContainer],
  render: () => <MapCard map={workshopMap} />
}

export const Unrated = {
  decorators: [withCardContainer],
  render: () => <MapCard map={unratedWorkshopMap} />
}

export const Grid = {
  render: () => <Maps maps={mapsList} />
}
