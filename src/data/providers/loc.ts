import { monthDayPath } from '../../lib/dates'
import { fetchWithTimeout } from '../../lib/fetch'
import type { HistoryItem } from '../../types/history'
import type { HistoryProvider, ProviderResult } from './types'

type LocResult = {
  title?: string
  description?: string | string[]
  date?: string
  id?: string
  url?: string
  image_url?: string[]
  subject?: string[]
}

type LocSearchResponse = {
  results?: LocResult[]
}

function descriptionText(d?: string | string[]): string | undefined {
  if (!d) return undefined
  return Array.isArray(d) ? d.join(' ') : d
}

/**
 * Library of Congress JSON search API (current public endpoint).
 * Results are typically year/collection-level — labeled as year or month precision.
 * https://www.loc.gov/apis/
 */
export const locProvider: HistoryProvider = {
  id: 'library-of-congress',
  async fetchForDate(date: Date): Promise<ProviderResult> {
    const year = date.getFullYear()
    const { mm, dd } = monthDayPath(date)
    const monthName = date.toLocaleString('en-US', { month: 'long' })
    // Prefer newspapers / photos around the birth year; do not invent matches.
    const query = encodeURIComponent(`${monthName} ${year}`)
    const url =
      `https://www.loc.gov/search/?q=${query}&fo=json&c=8` +
      `&fa=online-format:image|online-format:online+text`

    try {
      // Browser static hosting cannot set a custom User-Agent; LoC often omits CORS
      // headers, so this call may fail in-page. We never invent results — empty + error.
      const res = await fetchWithTimeout(
        url,
        {
          headers: {
            Accept: 'application/json',
          },
        },
        8_000,
      )
      if (!res.ok) {
        return {
          provider: 'library-of-congress',
          items: [],
          error: `HTTP ${res.status}`,
        }
      }
      const data = (await res.json()) as LocSearchResponse
      const results = data.results ?? []
      const items: HistoryItem[] = results.slice(0, 8).map((r, index) => {
        const dateStr = r.date ?? ''
        const exactDay = dateStr.includes(`${year}-${mm}-${dd}`)
        const sameMonth = dateStr.startsWith(`${year}-${mm}`)
        const precision = exactDay ? 'exact-date' : sameMonth ? 'month' : 'year'
        const image = r.image_url?.[0]
        return {
          id: `loc:${r.id ?? index}:${year}`,
          title: r.title?.trim() || 'Library of Congress item',
          summary: descriptionText(r.description),
          year,
          month: Number(mm),
          day: exactDay ? Number(dd) : undefined,
          precision,
          category: 'press',
          source: 'Library of Congress',
          sourceUrl: r.url,
          media: image
            ? {
                url: image,
                thumbUrl: image,
                credit: 'Library of Congress',
                license: {
                  name: 'See LoC item rights statement',
                  url: r.url,
                },
                sourcePageUrl: r.url,
              }
            : undefined,
          tags: r.subject?.slice(0, 4),
        }
      })
      return { provider: 'library-of-congress', items }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error'
      return {
        provider: 'library-of-congress',
        items: [],
        error: /Failed to fetch|NetworkError|CORS/i.test(message)
          ? 'Unavailable in-browser (CORS). No fabricated LoC items.'
          : message,
      }
    }
  },
}
