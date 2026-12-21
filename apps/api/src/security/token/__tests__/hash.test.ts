import { describe, expect, it } from 'bun:test'

import { compareHash, hashToken } from '../hash'

describe('token hash', () => {
  const TOKEN = 'a'.repeat(64)

  describe('hashToken', () => {
    it('is deterministic and does not return the token', async () => {
      const hash = await hashToken(TOKEN)

      expect(hash).not.toBe(TOKEN)
      expect(await hashToken(TOKEN)).toBe(hash)
    })

    it.each(['', '   '])('rejects blank token %j', async token => {
      await expect(hashToken(token)).rejects.toThrow('non-empty')
    })
  })

  describe('compareHash', () => {
    it('matches the token against its own hash', async () => {
      expect(await compareHash(TOKEN, await hashToken(TOKEN))).toBe(true)
    })

    it('does not match a different token', async () => {
      expect(await compareHash('b'.repeat(64), await hashToken(TOKEN))).toBe(
        false
      )
    })

    it.each(['', '   '])('rejects blank plain token %j', async plain => {
      await expect(compareHash(plain, 'hash')).rejects.toThrow('Plain token')
    })

    it.each(['', '   '])('rejects blank hashed token %j', async hashed => {
      await expect(compareHash(TOKEN, hashed)).rejects.toThrow('Hashed token')
    })
  })
})
