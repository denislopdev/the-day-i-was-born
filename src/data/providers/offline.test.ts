import { afterEach, describe, expect, it, vi } from 'vitest'
import { offlineProvider, resetOfflinePackCache } from './offline'

describe('offlineProvider', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    resetOfflinePackCache()
  })

  it('returns year-precision items only for curated years', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          version: 1,
          generatedAt: '2024-01-01T00:00:00.000Z',
          note: 'test',
          yearContext: [
            {
              year: 1969,
              title: 'Apollo 11',
              sourceUrl: 'https://en.wikipedia.org/wiki/Apollo_11',
            },
          ],
        }),
      })),
    )

    const hit = await offlineProvider.fetchForDate(new Date(1969, 6, 20))
    expect(hit.items).toHaveLength(1)
    expect(hit.items[0].precision).toBe('year')

    resetOfflinePackCache()
    const miss = await offlineProvider.fetchForDate(new Date(1970, 0, 1))
    // same cached pack from first load unless reset — reset above
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          version: 1,
          generatedAt: '2024-01-01T00:00:00.000Z',
          note: 'test',
          yearContext: [
            {
              year: 1969,
              title: 'Apollo 11',
            },
          ],
        }),
      })),
    )
    const miss2 = await offlineProvider.fetchForDate(new Date(1970, 0, 1))
    expect(miss2.items).toEqual([])
    expect(miss.items).toEqual([])
  })
})
