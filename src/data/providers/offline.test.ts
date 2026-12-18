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
          version: 2,
          generatedAt: '2024-01-01T00:00:00.000Z',
          note: 'test',
          yearContext: [
            {
              year: 1969,
              title: 'Apollo 11',
              sourceUrl: 'https://en.wikipedia.org/wiki/Apollo_11',
            },
          ],
          exactDates: [],
        }),
      })),
    )

    const hit = await offlineProvider.fetchForDate(new Date(1969, 6, 20))
    expect(hit.items).toHaveLength(1)
    expect(hit.items[0].precision).toBe('year')

    resetOfflinePackCache()
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          version: 2,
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
  })

  it('returns curated exact-date backups for sparse days', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          version: 2,
          generatedAt: '2024-01-01T00:00:00.000Z',
          note: 'test',
          yearContext: [
            {
              year: 1980,
              title: 'CNN launches',
            },
          ],
          exactDates: [
            {
              date: '1980-04-09',
              title: 'Soyuz 35 launched',
              sourceUrl: 'https://en.wikipedia.org/wiki/Soyuz_35',
              category: 'science',
            },
          ],
        }),
      })),
    )

    const result = await offlineProvider.fetchForDate(new Date(1980, 3, 9))
    expect(result.items.some((i) => i.precision === 'exact-date')).toBe(true)
    expect(result.items.some((i) => i.precision === 'year')).toBe(true)
    expect(result.items.find((i) => i.precision === 'exact-date')?.title).toContain('Soyuz')
  })
})
