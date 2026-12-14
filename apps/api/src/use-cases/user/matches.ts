import { matchRepo } from '@/data'

export const getStandardTeamMatches = async (teamId: string) => ({
  matches: await matchRepo.findStandardTeamMatches(teamId)
})
