import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

import { ModuleMocker, TEST_TEAM_ID, testUuids } from '@/__tests__'
import { ErrorCode } from '@/errors'

import { addSessionLink, getTeamSessions, removeSessionLink } from '../sessions'

const SESSION_ID = '00000000-0000-4000-9e5e-000000000001'
const LINK_ID = '00000000-0000-4000-9e5e-000000000002'

describe('sessions use cases', () => {
  const moduleMocker = new ModuleMocker(import.meta.url)

  let sessionRepo: Record<string, any>

  beforeEach(async () => {
    sessionRepo = {
      findTeamSessions: mock(async () => []),
      countUnassignedTeamMatches: mock(async () => 3),
      findTeamSession: mock(async () => ({
        id: SESSION_ID,
        date: '2026-12-01'
      })),
      createSessionLink: mock(async (link: any) => ({
        id: LINK_ID,
        title: link.title,
        url: link.url
      })),
      deleteSessionLink: mock(async () => true)
    }

    await moduleMocker.mock('@/data', () => ({ sessionRepo }))
  })

  afterEach(async () => {
    await moduleMocker.clear()
  })

  it('returns sessions with the count of matches without one', async () => {
    expect(await getTeamSessions(TEST_TEAM_ID)).toEqual({
      sessions: [],
      unassignedMatchCount: 3
    })
  })

  it('adds a link to a team session', async () => {
    const input = { title: 'VOD', url: 'https://example.com/vod' }

    const result = await addSessionLink(
      TEST_TEAM_ID,
      SESSION_ID,
      testUuids.ADMIN_1,
      input
    )

    expect(result.link.id).toBe(LINK_ID)
    expect(sessionRepo['createSessionLink']).toHaveBeenCalledWith({
      sessionId: SESSION_ID,
      createdBy: testUuids.ADMIN_1,
      ...input
    })
  })

  it('rejects a link for a session of another team', async () => {
    sessionRepo['findTeamSession']!.mockImplementation(async () => undefined)

    expect(
      addSessionLink(TEST_TEAM_ID, SESSION_ID, testUuids.ADMIN_1, {
        title: 'VOD',
        url: 'https://example.com/vod'
      })
    ).rejects.toMatchObject({ code: ErrorCode.NotFound })
    expect(sessionRepo['createSessionLink']).not.toHaveBeenCalled()
  })

  it('rejects removing a link that is not in the session', async () => {
    sessionRepo['deleteSessionLink']!.mockImplementation(async () => false)

    expect(
      removeSessionLink(TEST_TEAM_ID, SESSION_ID, LINK_ID)
    ).rejects.toMatchObject({ code: ErrorCode.NotFound })
  })
})
