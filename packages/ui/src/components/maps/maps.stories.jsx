import { MapCard, MapPeriod, Maps, MapsSkeleton, periodStart, toMaps } from '.'
import {
  mapsNow,
  mapsResponse,
  unratedWorkshopMap,
  workshopMap,
  workshopMapsResponse
} from './maps.mock'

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
  args: { period: MapPeriod.Quarter },
  argTypes: {
    period: { control: 'select', options: Object.values(MapPeriod) }
  },
  render: ({ period }) => (
    <Maps
      maps={toMaps(mapsResponse, {
        workshopMaps: workshopMapsResponse.maps,
        since: periodStart(period, mapsNow)
      })}
    />
  )
}
