import { monthDayPath } from '../../lib/dates'
import { fetchWithTimeout } from '../../lib/fetch'
import type { HistoryItem } from '../../types/history'
import type { HistoryProvider, ProviderResult } from './types'

type SummaryResponse = {
  title?: string
  extract?: string
  content_urls?: { desktop?: { page?: string } }
}

type WikiParseResponse = {
  parse?: { text?: { '*': string } }
  error?: { info?: string }
}

function monthName(date: Date): string {
  return date.toLocaleString('en-US', { month: 'long' })
}

function cleanText(html: string): string {
  return html
    .replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#91;.*?&#93;/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Same-year / same-month context from Wikipedia year pages + REST summary.
 * Labeled month or year — never claimed as exact calendar-day facts.
 */
export const wikipediaYearProvider: HistoryProvider = {
  id: 'wikipedia-year',
  async fetchForDate(date: Date): Promise<ProviderResult> {
    const year = date.getFullYear()
    const month = monthName(date)
    const { mm } = monthDayPath(date)
    const items: HistoryItem[] = []
    const errors: string[] = []

    try {
      const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${year}`
      const summaryRes = await fetchWithTimeout(
        summaryUrl,
        {
          headers: {
            Accept: 'application/json',
            'Api-User-Agent':
              'TheDayIWasBorn/1.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)',
          },
        },
        8_000,
      )
      if (summaryRes.ok) {
        const summary = (await summaryRes.json()) as SummaryResponse
        if (summary.extract) {
          items.push({
            id: `wikipedia-year:summary:${year}`,
            title: `${year} in overview`,
            summary: summary.extract.slice(0, 480),
            year,
            precision: 'year',
            category: 'culture',
            source: 'Wikipedia year summary',
            sourceUrl:
              summary.content_urls?.desktop?.page ??
              `https://en.wikipedia.org/wiki/${year}`,
          })
        }
      } else {
        errors.push(`summary HTTP ${summaryRes.status}`)
      }
    } catch (err) {
      errors.push(err instanceof Error ? err.message : 'summary error')
    }

    try {
      const page = `${month}_${year}`
      const url =
        `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(page)}` +
        `&prop=text&section=0&format=json&origin=*&redirects=1`
      const res = await fetchWithTimeout(
        url,
        {
          headers: {
            Accept: 'application/json',
            'Api-User-Agent':
              'TheDayIWasBorn/1.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)',
          },
        },
        10_000,
      )
      if (res.ok) {
        const data = (await res.json()) as WikiParseResponse
        const html = data.parse?.text?.['*'] ?? ''
        // Lead thumb captions / first paragraph often name major month events.
        const paras = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
          .map((m) => cleanText(m[1]))
          .filter((t) => t.length > 60)
        for (const [index, text] of paras.slice(0, 3).entries()) {
          items.push({
            id: `wikipedia-year:month-lead:${year}-${mm}:${index}`,
            title: text.slice(0, 160) + (text.length > 160 ? '…' : ''),
            summary: text.length > 160 ? text.slice(0, 420) : undefined,
            year,
            month: Number(mm),
            precision: 'month',
            category: 'events',
            source: 'Wikipedia month chronicle (lead)',
            sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(page)}`,
          })
        }
      } else if (res.status !== 404) {
        errors.push(`month lead HTTP ${res.status}`)
      }
    } catch (err) {
      errors.push(err instanceof Error ? err.message : 'month lead error')
    }

    return {
      provider: 'wikipedia-year',
      items,
      error: items.length === 0 && errors.length ? errors.join('; ') : undefined,
    }
  },
}
