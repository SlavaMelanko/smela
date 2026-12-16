import {
  MatchCard,
  Matches,
  MatchesSkeleton,
  MatchTeamStats,
  toMatch,
  toMatches
} from '.'
import {
  draw,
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

export const Feed = {
  render: () => <Matches matches={toMatches(matchesFeed, OWNER)} />
}

export const Loading = {
  render: () => <MatchesSkeleton />
}

export const LoadingWithoutPersonalStats = {
  render: () => <MatchesSkeleton withPersonalStats={false} />
}

export const Empty = {
  render: () => <Matches matches={[]} />
}

export const Collapsed = {
  render: () => <MatchCard match={toMatch(winWithBots, OWNER)} />
}

export const WithoutPersonalStats = {
  render: () => <MatchCard match={toMatch(winWithBots, null)} />
}

export const Expanded = {
  render: () => (
    <MatchCard match={toMatch(lossOnWorkshopMap, OWNER)} defaultOpen />
  )
}

export const Draw = {
  render: () => <MatchCard match={toMatch(draw, OWNER)} defaultOpen />
}

export const TeamStats = {
  render: () => <MatchTeamStats match={toMatch(winWithBots, OWNER)} />
}
