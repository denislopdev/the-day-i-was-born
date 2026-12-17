import { beforeEach, describe, expect, it } from 'vitest'
import { cacheClear, cacheGet, cacheSet } from './cache'

describe('cache', () => {
  beforeEach(() => {
    cacheClear()
    localStorage.clear()
  })

  it('stores and retrieves values', () => {
    cacheSet('k', { a: 1 }, 10_000)
    expect(cacheGet<{ a: number }>('k')).toEqual({ a: 1 })
  })

  it('expires values', () => {
    cacheSet('old', 'x', -1)
    expect(cacheGet('old')).toBeNull()
  })
})
