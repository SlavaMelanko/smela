import { MatchCard, Matches, MatchTeamStats, toMatch, toMatches } from '.'
import {
  draw,
  lossOnWorkshopMap,
  matchesPage,
  winWithBots
} from './matches.mock'

const OWNER = matchesPage.account_id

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
  render: () => <Matches matches={toMatches(matchesPage)} />
}

export const Empty = {
  render: () => <Matches matches={[]} />
}

export const Collapsed = {
  render: () => <MatchCard match={toMatch(winWithBots, OWNER)} />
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
