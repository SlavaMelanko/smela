// One time a team played a map
export interface MapPlay {
  name: string
  workshopId: string | null
  matchId: string
  playedAt: Date
}
