import { afterEach, describe, expect, it, vi } from 'vitest'
import { wikimediaProvider } from './wikimedia'

describe('wikimediaProvider', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('maps other-year onthisday items as anniversary and same-year as exact-date', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          events: [
            {
              text: 'Something happened',
              year: 1969,
              pages: [
                {
                  title: 'Event',
                  content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Event' } },
                  thumbnail: { source: 'https://example.com/t.jpg' },
                },
              ],
            },
            {
              text: 'Same calendar day in 2000',
              year: 2000,
              pages: [{ title: 'Same year' }],
            },
          ],
          births: [],
          deaths: [],
          holidays: [],
          selected: [],
        }),
      })),
    )

    const result = await wikimediaProvider.fetchForDate(new Date(2000, 6, 20))
    expect(result.error).toBeUndefined()
    expect(result.items).toHaveLength(2)
    expect(result.items[0].precision).toBe('anniversary')
    expect(result.items[0].category).toBe('events')
    expect(result.items[0].year).toBe(1969)
    expect(result.items[1].precision).toBe('exact-date')
    expect(result.items[1].year).toBe(2000)
  })

  it('returns error on HTTP failure without inventing items', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 503, json: async () => ({}) })),
    )
    const result = await wikimediaProvider.fetchForDate(new Date(2000, 0, 1))
    expect(result.items).toEqual([])
    expect(result.error).toMatch(/503/)
  })
})
