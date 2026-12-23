import { withQuery } from '@ui/lib/url'

import { apiClient } from './apiClient'
import {
  ADMIN_TEAMS_PATH,
  buildPath,
  TEAM_ACCEPT_INVITE_PATH,
  TEAM_DECLINE_INVITE_PATH,
  TEAM_LEGACY_MAPS_PATH,
  TEAM_LEGACY_MAPS_REFRESH_PATH,
  TEAM_MAPS_PATH,
  TEAM_MAPS_REFRESH_PATH,
  TEAM_MATCH_AVATARS_PATH,
  TEAM_MATCH_PATH,
  TEAM_MATCHES_PATH,
  TEAM_MEMBER_CANCEL_INVITE_PATH,
  TEAM_MEMBER_PATH,
  TEAM_MEMBER_PERMISSIONS_PATH,
  TEAM_MEMBER_RESEND_INVITE_PATH,
  TEAM_MEMBER_STEAM_PATH,
  TEAM_MEMBERS_DEFAULT_PERMISSIONS_PATH,
  TEAM_MEMBERS_PATH,
  TEAM_PATH,
  TEAM_SWITCH_PATH,
  TEAMS_PATH
} from './paths'

export const teamApi = {
  // Admin-only operations
  listTeams(params) {
    return apiClient.get(withQuery(ADMIN_TEAMS_PATH, params))
  },

  createTeam(data) {
    return apiClient.post(ADMIN_TEAMS_PATH, data)
  },

  // Verified user + admin operations
  createUserTeam(data) {
    return apiClient.post(TEAMS_PATH, data)
  },

  getTeam(teamId) {
    const path = buildPath(TEAM_PATH, { teamId })

    return apiClient.get(path)
  },

  updateTeam(teamId, data) {
    const path = buildPath(TEAM_PATH, { teamId })

    return apiClient.patch(path, data)
  },

  switchTeam(teamId) {
    const path = buildPath(TEAM_SWITCH_PATH, { teamId })

    return apiClient.post(path)
  },

  acceptInvite(teamId) {
    const path = buildPath(TEAM_ACCEPT_INVITE_PATH, { teamId })

    return apiClient.post(path)
  },

  declineInvite(teamId) {
    const path = buildPath(TEAM_DECLINE_INVITE_PATH, { teamId })

    return apiClient.post(path)
  },

  getMatches(teamId, params) {
    const path = buildPath(TEAM_MATCHES_PATH, { teamId })

    return apiClient.get(withQuery(path, params))
  },

  getMatch(teamId, matchId) {
    const path = buildPath(TEAM_MATCH_PATH, { teamId, matchId })

    return apiClient.get(path)
  },

  getMatchAvatars(teamId) {
    const path = buildPath(TEAM_MATCH_AVATARS_PATH, { teamId })

    return apiClient.get(path)
  },

  getMaps(teamId, params) {
    const path = buildPath(TEAM_MAPS_PATH, { teamId })

    return apiClient.get(withQuery(path, params))
  },

  refreshMaps(teamId) {
    const path = buildPath(TEAM_MAPS_REFRESH_PATH, { teamId })

    return apiClient.post(path)
  },

  getLegacyMaps(teamId, params) {
    const path = buildPath(TEAM_LEGACY_MAPS_PATH, { teamId })

    return apiClient.get(withQuery(path, params))
  },

  refreshLegacyMaps(teamId) {
    const path = buildPath(TEAM_LEGACY_MAPS_REFRESH_PATH, { teamId })

    return apiClient.post(path)
  },

  getMembers(teamId) {
    const path = buildPath(TEAM_MEMBERS_PATH, { teamId })

    return apiClient.get(path)
  },

  getMemberDefaultPermissions(teamId) {
    const path = buildPath(TEAM_MEMBERS_DEFAULT_PERMISSIONS_PATH, { teamId })

    return apiClient.get(path)
  },

  getMemberPermissions(teamId, memberId) {
    const path = buildPath(TEAM_MEMBER_PERMISSIONS_PATH, { teamId, memberId })

    return apiClient.get(path)
  },

  updateMemberPermissions(teamId, memberId, data) {
    const path = buildPath(TEAM_MEMBER_PERMISSIONS_PATH, { teamId, memberId })

    return apiClient.patch(path, data)
  },

  getMember(teamId, memberId) {
    const path = buildPath(TEAM_MEMBER_PATH, { teamId, memberId })

    return apiClient.get(path)
  },

  getMemberSteam(teamId, memberId) {
    const path = buildPath(TEAM_MEMBER_STEAM_PATH, { teamId, memberId })

    return apiClient.get(path)
  },

  updateMember(teamId, memberId, data) {
    const path = buildPath(TEAM_MEMBER_PATH, { teamId, memberId })

    return apiClient.patch(path, data)
  },

  deleteMember(teamId, memberId) {
    const path = buildPath(TEAM_MEMBER_PATH, { teamId, memberId })

    return apiClient.delete(path)
  },

  inviteMember(teamId, data) {
    const path = buildPath(TEAM_MEMBERS_PATH, { teamId })

    return apiClient.post(path, data)
  },

  resendInvite(teamId, memberId) {
    const path = buildPath(TEAM_MEMBER_RESEND_INVITE_PATH, { teamId, memberId })

    return apiClient.post(path)
  },

  cancelInvite(teamId, memberId) {
    const path = buildPath(TEAM_MEMBER_CANCEL_INVITE_PATH, { teamId, memberId })

    return apiClient.post(path)
  }
}
