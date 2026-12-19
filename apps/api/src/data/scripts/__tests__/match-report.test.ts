import { describe, expect, it } from 'bun:test'

import { parseMatchReport } from '../match-report'

const header = `| Name | Account ID | Team | spent | kills | deaths | assists | dmg | hsp | kdr | adr | mvp | ef | ud | 3k | 4k | 5k | clutchk | firstk | pistolk | sniperk | blindk | bombk | firedmg | uniquek | dinks | chickenk |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |`

const report = (mapLine: string) => `# 20261212_123117_utc

## Map

${mapLine}

Workshop ID:
[3851105299](https://steamcommunity.com/sharedfiles/filedetails/?id=3851105299)

## Player stats (all rounds)

${header}
| smela | 893610522 | CT | 33750 | 11 | 7 | 2 | 1074.00 | 45.45 | 1.57 | 90 | 1 | 1 | 58 | 1 | 0 | 0 | 0 | 3 | 2 | 2 | 0 | 0 | 58 | 0 | 5 | 0 |
| Oscar | 0 | T | 23600 | 2 | 10 | 3 | 605.00 | 100.00 | 0.20 | 50 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
`

describe('parseMatchReport', () => {
  it('reads the match, with the score as CT:T', () => {
    const { match } = parseMatchReport(
      report(
        '`de_concrete_d` (casual, ended 9:3 after 17 min, 12 rounds, 12:32 to 12:49 UTC)'
      )
    )

    expect(match).toEqual({
      mapName: 'de_concrete_d',
      workshopId: 3851105299,
      mode: 'casual',
      startedAt: new Date('2026-12-12T12:32:00Z'),
      endedAt: new Date('2026-12-12T12:49:00Z'),
      ctScore: 9,
      tScore: 3
    })
  })

  it('reads a draw', () => {
    const { match } = parseMatchReport(
      report(
        '`de_thera` (competitive, draw 8:8 after 29 min, 16 rounds, 13:15 to 13:44 UTC)'
      )
    )

    expect(match).toMatchObject({ mode: 'competitive', ctScore: 8, tScore: 8 })
  })

  it('reads a map line wrapped across lines', () => {
    const { match } = parseMatchReport(
      report(
        '`de_olsztyn_zima_v2` (competitive, ended 9:2 after 18 min, 11 rounds, 12:02 to\n12:19 UTC)'
      )
    )

    expect(match).toMatchObject({
      mapName: 'de_olsztyn_zima_v2',
      ctScore: 9,
      tScore: 2,
      startedAt: new Date('2026-12-12T12:02:00Z'),
      endedAt: new Date('2026-12-12T12:19:00Z')
    })
  })

  it('maps players: SteamID64, bot, side and headshot kills', () => {
    const { players } = parseMatchReport(
      report(
        '`de_thera` (casual, ended 9:3 after 17 min, 12 rounds, 12:32 to 12:49 UTC)'
      )
    )

    expect(players[0]).toMatchObject({
      steamId: '76561198853876250',
      side: 3,
      damage: 1074,
      headshotKills: 5
    })
    expect(players[1]).toMatchObject({ steamId: null, side: 2 })
  })
})
