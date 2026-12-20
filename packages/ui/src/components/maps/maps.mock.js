import { toMaps } from './adapter'

const STEAM_IMAGES = 'https://images.steamusercontent.com/ugc'

const play = (matchId, playedAt) => ({ matchId, playedAt })

// Response of GET /user/teams/:id/maps, newest first, with the cached Steam
// details. Official maps have no workshop id, so they have none
export const mapsResponse = {
  maps: [
    {
      name: 'de_basalt',
      workshopId: '3329258290',
      title: 'Basalt',
      imageUrls: [
        `${STEAM_IMAGES}/37822381762890867/1489C4BD868A78C40224789DEB59696C7B10D3C4/`,
        `${STEAM_IMAGES}/2413459568171605336/4494E296CA50BAF74671704A26745C2CF916B84E/`,
        `${STEAM_IMAGES}/2413459568171605617/5DBE7C07700D0A05EA30104E9A966C6D18F8C1C2/`
      ],
      rating: 4.5,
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
      title: 'Thera',
      imageUrls: [
        `${STEAM_IMAGES}/2461861298276034226/759A5D8D908293A1FF42A7DDEBC9CADBC2DCCB45/`
      ],
      rating: 5,
      plays: [
        play('m15', '2026-12-12T13:44:00Z'),
        play('m8', '2026-11-02T19:30:00Z')
      ]
    },
    {
      name: 'de_dust2',
      workshopId: null,
      title: null,
      imageUrls: [],
      rating: null,
      plays: [
        play('m14', '2026-12-11T20:05:00Z'),
        play('m11', '2026-12-05T18:00:00Z'),
        play('m9', '2026-11-28T21:10:00Z')
      ]
    },
    {
      name: 'mirror_de_inferno',
      workshopId: '3110463075',
      title: 'Inferno (Mirror)',
      imageUrls: [
        `${STEAM_IMAGES}/2383035539697092588/F8CC8E026B07951E9CC75236B7826E49838FDC82/`
      ],
      rating: 3.5,
      plays: [play('m13', '2026-12-10T19:15:00Z')]
    },
    {
      name: 'de_concrete_d',
      workshopId: '3851105299',
      title: 'de_concrete [CS2]',
      imageUrls: [
        `${STEAM_IMAGES}/11605828507043925086/134E5B5016BCE5244659C45641BC8465529CF9EF/`
      ],
      rating: 2.5,
      plays: [play('m12', '2026-12-09T21:40:00Z')]
    },
    {
      name: 'nukesunset',
      workshopId: '3850735651',
      title: null,
      imageUrls: [],
      rating: null,
      plays: []
    }
  ],
  stale: false
}

export const [workshopMap] = toMaps(mapsResponse)

export const singleImageMap = {
  ...workshopMap,
  imageUrls: [workshopMap.imageUrls[0]]
}

// Steam has no rating for a workshop item without votes
export const unratedWorkshopMap = { ...singleImageMap, rating: null }
