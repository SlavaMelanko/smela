import { getTeamTabs, TeamTab } from '../tabs'

const t = key => key
const team = { memberCount: 0 }

describe('getTeamTabs', () => {
  it('leaves out the matches tab by default', () => {
    expect(getTeamTabs(team, t).map(tab => tab.value)).toEqual([
      TeamTab.GENERAL,
      TeamTab.MEMBERS
    ])
  })

  it('puts the matches tab between general and members when asked', () => {
    expect(
      getTeamTabs(team, t, { withMatches: true }).map(tab => tab.value)
    ).toEqual([TeamTab.GENERAL, TeamTab.MATCHES, TeamTab.MEMBERS])
  })
})
