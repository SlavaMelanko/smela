import { toMaps } from './adapter'

// Map fields of the team match feed, newest first. Official maps have no workshop id
export const mapsFeed = {
  matches: [
    { mapName: 'de_basalt', workshopId: 3329258290 },
    { mapName: 'de_thera', workshopId: 3121217565 },
    { mapName: 'de_dust2', workshopId: null },
    { mapName: 'mirror_de_inferno', workshopId: 3110463075 },
    { mapName: 'de_concrete_d', workshopId: 3851105299 },
    { mapName: 'nukesunset', workshopId: 3850735651 },
    { mapName: 'de_basalt', workshopId: 3329258290 }
  ]
}

// Response of GET /user/teams/:id/matches/maps, taken from Steam for the
// workshop ids above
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

export const mapsList = toMaps(mapsFeed, {
  workshopMaps: workshopMapsResponse.maps
})

export const [workshopMap] = mapsList

// The API sends no rating when a workshop item has no votes yet
export const unratedWorkshopMap = { ...workshopMap, rating: null }
