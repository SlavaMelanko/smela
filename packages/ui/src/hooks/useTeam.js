import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query'
import { defaultOptions } from '@ui/components/Pagination'
import { authKeys } from '@ui/hooks/useAuth'
import { UserStatus } from '@ui/lib/types'
import { teamApi } from '@ui/services/backend'
import { useEffect, useRef } from 'react'

export const teamKeys = {
  all: () => ['teams'],
  teams: () => [...teamKeys.all(), 'teams'],
  teamsList: params => [...teamKeys.teams(), 'list', params],
  team: id => [...teamKeys.teams(), id],
  matches: teamId => [...teamKeys.team(teamId), 'matches'],
  matchesLists: teamId => [...teamKeys.matches(teamId), 'list'],
  matchesList: (teamId, filter) => [...teamKeys.matchesLists(teamId), filter],
  match: (teamId, matchId) => [...teamKeys.matches(teamId), matchId],
  matchAvatars: teamId => [...teamKeys.matches(teamId), 'avatars'],
  maps: teamId => [...teamKeys.team(teamId), 'maps'],
  mapsList: (teamId, filter) => [...teamKeys.maps(teamId), 'list', filter],
  legacyMaps: teamId => [...teamKeys.team(teamId), 'legacyMaps'],
  legacyMapsList: (teamId, filter) => [
    ...teamKeys.legacyMaps(teamId),
    'list',
    filter
  ],
  members: teamId => [...teamKeys.team(teamId), 'members'],
  member: (teamId, memberId) => [...teamKeys.members(teamId), memberId],
  memberSteam: (teamId, memberId) => [
    ...teamKeys.member(teamId, memberId),
    'steam'
  ],
  memberDefaultPermissions: teamId => [
    ...teamKeys.members(teamId),
    'defaultPermissions'
  ],
  memberPermissions: (teamId, memberId) => [
    ...teamKeys.member(teamId, memberId),
    'permissions'
  ]
}

const patchTeam = (team, teamId, changes) =>
  team?.id === teamId ? { ...team, ...changes } : team

// Syncs /me cache, which holds the team as active and in the switcher list
const patchCachedTeam = (cached, teamId, changes) => {
  if (!cached || !changes) {
    return cached
  }

  return {
    ...cached,
    team: patchTeam(cached.team, teamId, changes),
    teams: cached.teams?.map(team => patchTeam(team, teamId, changes))
  }
}

// Admin: always fresh — browsing multiple teams in real time.
const teamQueryOptions = {
  staleTime: 0,
  gcTime: 60 * 1000,
  refetchOnWindowFocus: true
}

// User: less strict — team data is not expected to change often, and can be kept in cache.
export const userTeamQueryOptions = {
  ...teamQueryOptions,
  staleTime: 100 * 1000, // 100 seconds
  gcTime: 5 * 60 * 1000 // 5 minutes
}

export const useTeams = (params = {}) => {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: teamKeys.teamsList(params),
    queryFn: () => teamApi.listTeams(params),
    placeholderData: keepPreviousData,
    ...teamQueryOptions
  })

  return {
    teams: data?.teams ?? [],
    pagination: data?.pagination ?? defaultOptions,
    isPending,
    isError,
    error,
    refetch
  }
}

export const useCreateTeam = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: data => teamApi.createTeam(data),
    onMutate: async newTeam => {
      await queryClient.cancelQueries({ queryKey: teamKeys.all() })

      const previousTeams = queryClient.getQueryData(teamKeys.teamsList({}))

      queryClient.setQueryData(teamKeys.teamsList({}), old => {
        const now = new Date().toISOString()
        const optimisticTeam = {
          ...newTeam,
          id: `temp-${now}`,
          createdAt: now,
          updatedAt: now
        }

        const teams = old?.teams ?? []

        const pagination = old?.pagination ?? defaultOptions

        return {
          teams: [optimisticTeam, ...teams],
          pagination: {
            ...pagination,
            total: pagination.total + 1
          }
        }
      })

      return { previousTeams }
    },
    onError: (_error, _newTeam, context) => {
      queryClient.setQueryData(teamKeys.teamsList({}), context?.previousTeams)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.teams() })
    }
  })
}

export const useCreateUserTeam = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: data => teamApi.createUserTeam(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.user() })
    }
  })
}

// Switching, accepting and declining all return the user's fresh team state
const useUserTeamsMutation = mutationFn => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: ({ team, teams, invites }) => {
      queryClient.setQueryData(
        authKeys.user(),
        cached => cached && { ...cached, team, teams, invites }
      )
    }
  })
}

export const useSwitchTeam = () => useUserTeamsMutation(teamApi.switchTeam)

export const useAcceptTeamInvite = () =>
  useUserTeamsMutation(teamApi.acceptInvite)

export const useDeclineTeamInvite = () =>
  useUserTeamsMutation(teamApi.declineInvite)

export const useTeam = (id, options = {}) => {
  return useQuery({
    queryKey: teamKeys.team(id),
    queryFn: () => teamApi.getTeam(id),
    select: data => data?.team,
    enabled: !!id,
    ...teamQueryOptions,
    ...options
  })
}

export const useUpdateTeam = teamId => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: data => teamApi.updateTeam(teamId, data),
    onSuccess: data => {
      queryClient.invalidateQueries({
        queryKey: teamKeys.team(teamId),
        exact: true
      })

      queryClient.setQueryData(authKeys.user(), cached =>
        patchCachedTeam(cached, teamId, { name: data.team.name })
      )
    }
  })
}

// Map details come from our cache at once, on the maps and matches pages. A
// stale cache is synced with Steam once per team and visit, and the list is
// fetched again only when something changed, so a Steam failure keeps the
// cached copy without retrying in a loop. The sync is silent: its failure
// never leaves the page
const useRefreshWhenStale = ({ teamId, stale, refresh, queryKey }) => {
  const queryClient = useQueryClient()
  const refreshedTeamId = useRef(null)

  const { mutate } = useMutation({
    mutationFn: refresh,
    meta: { silent: true },
    onSuccess: ({ refreshed }) => {
      if (refreshed > 0) {
        queryClient.invalidateQueries({ queryKey })
      }
    }
  })

  useEffect(() => {
    if (stale && refreshedTeamId.current !== teamId) {
      refreshedTeamId.current = teamId
      mutate()
    }
  }, [stale, teamId, mutate])
}

// Keeps the current list on screen while a new search, period, or sort
// loads, but never shows one team's list for another
const keepTeamPreviousData = teamId => (previousData, previousQuery) =>
  previousQuery?.queryKey.includes(teamId) ? previousData : undefined

// Its map details come from the same cache as the maps list
export const useTeamMatches = (teamId, filter, options = {}) => {
  const query = useQuery({
    queryKey: teamKeys.matchesList(teamId, filter),
    queryFn: () => teamApi.getMatches(teamId, filter),
    enabled: !!teamId,
    placeholderData: keepTeamPreviousData(teamId),
    ...teamQueryOptions,
    ...options
  })

  useRefreshWhenStale({
    teamId,
    stale: query.data?.stale,
    refresh: () => teamApi.refreshMaps(teamId),
    queryKey: teamKeys.matchesLists(teamId)
  })

  return query
}

export const useTeamMatch = (teamId, matchId, options = {}) => {
  return useQuery({
    queryKey: teamKeys.match(teamId, matchId),
    queryFn: () => teamApi.getMatch(teamId, matchId),
    select: data => data.match,
    enabled: !!teamId && !!matchId,
    ...teamQueryOptions,
    ...options
  })
}

// Best effort: Steam can be slow or down, and the matches show letters until avatars arrive
export const useTeamMatchAvatars = (teamId, options = {}) => {
  return useQuery({
    queryKey: teamKeys.matchAvatars(teamId),
    queryFn: () => teamApi.getMatchAvatars(teamId),
    select: data => data.avatars,
    enabled: !!teamId,
    staleTime: 60 * 60 * 1000, // avatars rarely change, so spare Steam calls
    refetchOnWindowFocus: false,
    retry: false,
    ...options
  })
}

export const useTeamMaps = (teamId, filter, options = {}) => {
  const query = useQuery({
    queryKey: teamKeys.mapsList(teamId, filter),
    queryFn: () => teamApi.getMaps(teamId, filter),
    enabled: !!teamId,
    placeholderData: keepTeamPreviousData(teamId),
    ...teamQueryOptions,
    ...options
  })

  useRefreshWhenStale({
    teamId,
    stale: query.data?.stale,
    refresh: () => teamApi.refreshMaps(teamId),
    queryKey: teamKeys.maps(teamId)
  })

  return query
}

// The legacy history never changes, so each list is fetched once per session
export const useTeamLegacyMaps = (teamId, filter, options = {}) => {
  const query = useQuery({
    queryKey: teamKeys.legacyMapsList(teamId, filter),
    queryFn: () => teamApi.getLegacyMaps(teamId, filter),
    enabled: !!teamId,
    staleTime: Infinity,
    placeholderData: keepTeamPreviousData(teamId),
    ...options
  })

  useRefreshWhenStale({
    teamId,
    stale: query.data?.stale,
    refresh: () => teamApi.refreshLegacyMaps(teamId),
    queryKey: teamKeys.legacyMaps(teamId)
  })

  return query
}

export const useTeamMembers = (teamId, options = {}) => {
  return useQuery({
    queryKey: teamKeys.members(teamId),
    queryFn: () => teamApi.getMembers(teamId),
    select: data => data?.members ?? [],
    enabled: !!teamId,
    ...teamQueryOptions,
    ...options
  })
}

export const useTeamMember = (teamId, memberId, options = {}) => {
  return useQuery({
    queryKey: teamKeys.member(teamId, memberId),
    queryFn: () => teamApi.getMember(teamId, memberId),
    select: data => data?.member,
    enabled: !!teamId && !!memberId,
    ...teamQueryOptions,
    ...options
  })
}

export const useTeamMemberSteam = (
  teamId,
  memberId,
  { enabled = true } = {}
) => {
  return useQuery({
    queryKey: teamKeys.memberSteam(teamId, memberId),
    queryFn: () => teamApi.getMemberSteam(teamId, memberId),
    select: data => data.steam,
    enabled: enabled && !!teamId && !!memberId,
    ...userTeamQueryOptions
  })
}

export const useInviteMember = teamId => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: data => teamApi.inviteMember(teamId, data),
    onMutate: async newMember => {
      await queryClient.cancelQueries({ queryKey: teamKeys.members(teamId) })

      const previousMembers = queryClient.getQueryData(teamKeys.members(teamId))

      queryClient.setQueryData(teamKeys.members(teamId), old => {
        const optimisticMember = {
          ...newMember,
          id: `...`,
          status: UserStatus.Pending
        }

        const currentMembers = old?.members ?? []

        return { members: [optimisticMember, ...currentMembers] }
      })

      return { previousMembers }
    },
    onError: (_error, _newMember, context) => {
      queryClient.setQueryData(
        teamKeys.members(teamId),
        context?.previousMembers
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.team(teamId) })
    }
  })
}

export const useUpdateTeamMember = (teamId, memberId, selfId) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: data => teamApi.updateMember(teamId, memberId, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: teamKeys.members(teamId) })

      // Sync /me cache to avoid a full refetch and UI blink
      if (memberId === selfId) {
        queryClient.setQueryData(authKeys.user(), cached => {
          const withUser =
            cached && variables.member
              ? { ...cached, user: { ...cached.user, ...variables.member } }
              : cached

          return patchCachedTeam(withUser, teamId, variables.membership)
        })
      }
    }
  })
}

export const useTeamMemberDefaultPermissions = teamId => {
  return useQuery({
    queryKey: teamKeys.memberDefaultPermissions(teamId),
    queryFn: () => teamApi.getMemberDefaultPermissions(teamId),
    select: data => data?.permissions,
    enabled: !!teamId,
    ...teamQueryOptions
  })
}

export const useTeamMemberPermissions = (teamId, memberId) => {
  return useQuery({
    queryKey: teamKeys.memberPermissions(teamId, memberId),
    queryFn: () => teamApi.getMemberPermissions(teamId, memberId),
    select: data => data?.permissions,
    enabled: !!teamId && !!memberId,
    ...userTeamQueryOptions
  })
}

export const useUpdateTeamMemberPermissions = (teamId, memberId) => {
  const queryClient = useQueryClient()
  const queryKey = teamKeys.memberPermissions(teamId, memberId)

  return useMutation({
    mutationFn: data => teamApi.updateMemberPermissions(teamId, memberId, data),
    onMutate: async data => {
      await queryClient.cancelQueries({ queryKey })

      const previousPermissions = queryClient.getQueryData(queryKey)

      queryClient.setQueryData(queryKey, data)

      return { previousPermissions }
    },
    onError: (_error, _data, context) => {
      queryClient.setQueryData(queryKey, context?.previousPermissions)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    }
  })
}

export const useResendMemberInvite = teamId => {
  return useMutation({
    mutationFn: memberId => teamApi.resendInvite(teamId, memberId)
  })
}

export const useCancelMemberInvite = teamId => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: memberId => teamApi.cancelInvite(teamId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.members(teamId) })
    }
  })
}

export const useRemoveMember = teamId => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: memberId => teamApi.deleteMember(teamId, memberId),
    onMutate: async memberId => {
      await queryClient.cancelQueries({ queryKey: teamKeys.members(teamId) })
      await queryClient.cancelQueries({
        queryKey: teamKeys.team(teamId),
        exact: true
      })

      const previousMembers = queryClient.getQueryData(teamKeys.members(teamId))
      const previousTeam = queryClient.getQueryData(teamKeys.team(teamId))

      queryClient.setQueryData(teamKeys.members(teamId), old => {
        const currentMembers = old?.members ?? []

        return { members: currentMembers.filter(m => m.id !== memberId) }
      })

      queryClient.setQueryData(teamKeys.team(teamId), old => {
        if (!old?.team) {
          return old
        }

        return {
          team: {
            ...old.team,
            memberCount: Math.max(0, old.team.memberCount - 1)
          }
        }
      })

      return { previousMembers, previousTeam }
    },
    onError: (_error, _memberId, context) => {
      queryClient.setQueryData(
        teamKeys.members(teamId),
        context?.previousMembers
      )

      queryClient.setQueryData(teamKeys.team(teamId), context?.previousTeam)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.members(teamId) })
      queryClient.invalidateQueries({
        queryKey: teamKeys.team(teamId),
        exact: true
      })
    }
  })
}

// Leaving removes the active team, so /me must refetch to pick the next one
export const useLeaveUserTeam = (teamId, memberId) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => teamApi.deleteMember(teamId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.user() })
      // Drop the left team's details and members, so rejoining starts fresh
      queryClient.removeQueries({ queryKey: teamKeys.team(teamId) })
    }
  })
}
