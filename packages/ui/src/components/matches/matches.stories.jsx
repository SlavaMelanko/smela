import {
  MatchCard,
  MatchCardView,
  Matches,
  MatchesSkeleton,
  toMatch,
  toMatches
} from '.'
import {
  lossOnWorkshopMap,
  matchesFeed,
  OWNER_STEAM_ID as OWNER,
  winWithBots
} from './matches.mock'

const withContainer = Story => (
  <div className='mx-auto w-full max-w-3xl'>
    <Story />
  </div>
)

export default {
  title: 'Components/Matches',
  decorators: [withContainer],
  parameters: { layout: 'padded' }
}

const viewControl = {
  args: { view: MatchCardView.Personal },
  argTypes: {
    view: { control: 'inline-radio', options: Object.values(MatchCardView) }
  }
}

export const Empty = {
  render: () => <Matches matches={[]} />
}

export const Loading = {
  ...viewControl,
  render: ({ view }) => <MatchesSkeleton view={view} />
}

export const Minimal = {
  render: () => (
    <MatchCard
      match={toMatch(winWithBots, null)}
      view={MatchCardView.Minimal}
    />
  )
}

export const Personal = {
  render: () => <MatchCard match={toMatch(winWithBots, OWNER)} />
}

export const PersonalWithoutViewer = {
  render: () => <MatchCard match={toMatch(winWithBots, null)} />
}

export const Team = {
  render: () => (
    <MatchCard
      match={toMatch(lossOnWorkshopMap, OWNER)}
      view={MatchCardView.Team}
    />
  )
}

export const Feed = {
  ...viewControl,
  render: ({ view }) => (
    <Matches matches={toMatches(matchesFeed, OWNER)} view={view} />
  )
}
