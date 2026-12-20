import { monthDayPath } from '../../lib/dates'
import { fetchWithTimeout } from '../../lib/fetch'
import { isLikelyPhotograph } from '../../lib/media'
import type { HistoryCategory, HistoryItem, HistoryMedia } from '../../types/history'
import type { HistoryProvider, ProviderResult } from './types'

type WikiPage = {
  title?: string
  content_urls?: { desktop?: { page?: string } }
  thumbnail?: { source?: string }
  originalimage?: { source?: string }
}

type WikiEvent = {
  text?: string
  year?: number
  pages?: WikiPage[]
}

type OnThisDayResponse = {
  selected?: WikiEvent[]
  events?: WikiEvent[]
  births?: WikiEvent[]
  deaths?: WikiEvent[]
  holidays?: WikiEvent[]
}

function mediaFromPage(page?: WikiPage): HistoryMedia | undefined {
  const url = page?.originalimage?.source ?? page?.thumbnail?.source
  if (!page || !url || !isLikelyPhotograph(url, page.title)) return undefined
  return {
    url,
    thumbUrl: page.thumbnail?.source,
    caption: page.title,
    credit: 'Wikimedia Commons / Wikipedia',
    license: {
      name: 'See source page for license',
      url: page.content_urls?.desktop?.page,
    },
    sourcePageUrl: page.content_urls?.desktop?.page,
  }
}

function mediaFromPages(pages?: WikiPage[]): HistoryMedia | undefined {
  for (const page of pages ?? []) {
    const media = mediaFromPage(page)
    if (media) return media
  }
  return undefined
}

function sourceFromPages(pages?: WikiPage[]): string | undefined {
  return pages?.find((page) => page.content_urls?.desktop?.page)?.content_urls?.desktop?.page
}

function mapEvents(
  events: WikiEvent[] | undefined,
  category: HistoryCategory,
  mm: string,
  dd: string,
  selectedYear: number,
): HistoryItem[] {
  if (!events?.length) return []
  return events.map((event, index) => {
      const page = event.pages?.[0]
    const year = typeof event.year === 'number' ? event.year : undefined
    const title = event.text?.trim() || page?.title || 'Untitled'
    const id = `wikimedia:${category}:${mm}-${dd}:${year ?? 'x'}:${index}`
    // Same calendar day + matching year is exact-date; other years stay anniversary.
    const precision = year === selectedYear ? ('exact-date' as const) : ('anniversary' as const)
    return {
      id,
      title,
      year,
      month: Number(mm),
      day: Number(dd),
      precision,
      category,
      source: 'Wikimedia On This Day',
      sourceUrl: sourceFromPages(event.pages),
      media: mediaFromPages(event.pages),
    }
  })
}

export const wikimediaProvider: HistoryProvider = {
  id: 'wikimedia-onthisday',
  async fetchForDate(date: Date): Promise<ProviderResult> {
    const { mm, dd } = monthDayPath(date)
    const url = `https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/all/${mm}/${dd}`
    try {
      const res = await fetchWithTimeout(url, {
        headers: {
          Accept: 'application/json',
          // Identify the app politely; no API key required for this feed.
          'Api-User-Agent':
            'TheDayIWasBorn/1.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)',
        },
      })
      if (!res.ok) {
        return {
          provider: 'wikimedia-onthisday',
          items: [],
          error: `HTTP ${res.status}`,
        }
      }
      const data = (await res.json()) as OnThisDayResponse
      const selectedYear = date.getFullYear()
      const items = [
        ...mapEvents(data.selected, 'selected', mm, dd, selectedYear),
        ...mapEvents(data.events, 'events', mm, dd, selectedYear),
        ...mapEvents(data.births, 'births', mm, dd, selectedYear),
        ...mapEvents(data.deaths, 'deaths', mm, dd, selectedYear),
        ...mapEvents(data.holidays, 'holidays', mm, dd, selectedYear),
      ]
      return { provider: 'wikimedia-onthisday', items }
    } catch (err) {
      return {
        provider: 'wikimedia-onthisday',
        items: [],
        error: err instanceof Error ? err.message : 'Network error',
      }
    }
  },
}
