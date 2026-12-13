import { matchRepo } from '@/data'

export const getTeamMatches = async (teamId: string) => ({
  matches: await matchRepo.findTeamMatches(teamId)
})
