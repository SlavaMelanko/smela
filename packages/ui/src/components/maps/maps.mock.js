import { toMaps } from './adapter'

// Response of GET /user/teams/:id/maps, newest first. Official maps have no
// workshop id. Plays spread over more than a year, so every period counts
// differently
const play = (matchId, playedAt) => ({ matchId, playedAt })

export const mapsResponse = {
  maps: [
    {
      name: 'de_basalt',
      workshopId: '3329258290',
      plays: [
        play('m16', '2026-12-12T14:12:00Z'),
        play('m10', '2026-12-01T18:30:00Z'),
        play('m6', '2026-10-20T19:00:00Z'),
        play('m4', '2026-07-05T17:45:00Z'),
        play('m2', '2026-02-14T20:20:00Z')
      ]
    },
    {
      name: 'de_thera',
      workshopId: '3121217565',
      plays: [
        play('m15', '2026-12-12T13:44:00Z'),
        play('m8', '2026-11-02T19:30:00Z')
      ]
    },
    {
      name: 'de_dust2',
      workshopId: null,
      plays: [
        play('m14', '2026-12-11T20:05:00Z'),
        play('m11', '2026-12-05T18:00:00Z'),
        play('m9', '2026-11-28T21:10:00Z'),
        play('m5', '2026-09-01T19:40:00Z'),
        play('m3', '2026-03-03T18:15:00Z'),
        play('m1', '2025-10-10T20:00:00Z')
      ]
    },
    {
      name: 'mirror_de_inferno',
      workshopId: '3110463075',
      plays: [play('m13', '2026-12-10T19:15:00Z')]
    },
    {
      name: 'de_concrete_d',
      workshopId: '3851105299',
      plays: [play('m12', '2026-12-09T21:40:00Z')]
    },
    {
      name: 'nukesunset',
      workshopId: '3850735651',
      plays: [play('m7', '2026-10-28T20:10:00Z')]
    }
  ]
}

// Fixed "now" right after the last play, so period counts stay stable
export const mapsNow = Date.parse('2026-12-13T00:00:00Z')

// Response of GET /user/teams/:id/maps/steam for the workshop ids above
export const workshopMapsResponse = {
  maps: {
    3110463075: {
      title: 'Inferno (Mirror)',
      imageUrl:
        'https://images.steamusercontent.com/ugc/2383035539697092588/F8CC8E026B07951E9CC75236B7826E49838FDC82/',
      rating: 3.5
    },
    3121217565: {
      title: 'Thera',
      imageUrl:
        'https://images.steamusercontent.com/ugc/2461861298276034226/759A5D8D908293A1FF42A7DDEBC9CADBC2DCCB45/',
      rating: 5
    },
    3329258290: {
      title: 'Basalt',
      imageUrl:
        'https://images.steamusercontent.com/ugc/37822381762890867/1489C4BD868A78C40224789DEB59696C7B10D3C4/',
      rating: 4.5
    },
    3850735651: {
      title: 'Nuke Sunset',
      imageUrl:
        'https://images.steamusercontent.com/ugc/17982694837131795857/25198B064115F228FED6D00CB7CE9B54A700B54E/',
      rating: 5
    },
    3851105299: {
      title: 'de_concrete [CS2]',
      imageUrl:
        'https://images.steamusercontent.com/ugc/11605828507043925086/134E5B5016BCE5244659C45641BC8465529CF9EF/',
      rating: 2.5
    }
  }
}

export const [workshopMap] = toMaps(mapsResponse, {
  workshopMaps: workshopMapsResponse.maps
})

// The API sends no rating when a workshop item has no votes yet
export const unratedWorkshopMap = { ...workshopMap, rating: null }
