import { TimeAgoBadge } from './TimeAgoBadge'
import { YouBadge } from './YouBadge'

const ago = seconds => new Date(Date.now() - seconds * 1000).toISOString()

const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const withContainer = Story => (
  <div className='flex items-center p-6'>
    <Story />
  </div>
)

export default {
  title: 'Components/Badges',
  decorators: [withContainer],
  parameters: { layout: 'centered' }
}

export const TimeAgo = {
  render: () => (
    <table className='border-separate border-spacing-y-2 text-sm'>
      <tbody>
        {[
          { label: 'just now (30s)', date: ago(30) },
          { label: '1 minute', date: ago(MINUTE) },
          { label: '5 minutes', date: ago(5 * MINUTE) },
          { label: '1 hour', date: ago(HOUR) },
          { label: '3 hours', date: ago(3 * HOUR) },
          { label: '1 day (yesterday)', date: ago(DAY) },
          { label: '6 days', date: ago(6 * DAY) },
          { label: '7 days (1 week)', date: ago(7 * DAY) },
          { label: '25 days (3 weeks)', date: ago(25 * DAY) },
          { label: '31 days (date fallback)', date: ago(31 * DAY) },
          { label: 'null', date: null }
        ].map(({ label, date }) => (
          <tr key={label}>
            <td className='pr-8 text-muted-foreground'>{label}</td>
            <td>
              <TimeAgoBadge date={date} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export const You = {
  render: () => (
    <div className='flex flex-col items-center gap-4'>
      <div className='flex items-center gap-1 text-sm'>
        Alice Smith <YouBadge />
      </div>
      <div className='flex items-center gap-1 text-lg'>
        Bob Jones <YouBadge className='text-lg' />
      </div>
    </div>
  )
}
