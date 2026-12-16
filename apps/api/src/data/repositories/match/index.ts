import {
  findStandardTeamMatches,
  findTeamMatchSteamIds,
  findTeamMatchWorkshopIds
} from './queries'

export * from './types'

export const matchRepo = {
  findStandardTeamMatches,
  findTeamMatchSteamIds,
  findTeamMatchWorkshopIds
}
