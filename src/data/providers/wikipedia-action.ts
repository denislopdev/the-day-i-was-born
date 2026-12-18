import { monthDayPath } from '../../lib/dates'
import { fetchWithTimeout } from '../../lib/fetch'
import type { HistoryItem } from '../../types/history'
import type { HistoryProvider, ProviderResult } from './types'

type WikiParseResponse = {
  parse?: {
    title?: string
    text?: { '*': string }
    sections?: Array<{ line?: string; index?: string }>
  }
  error?: { info?: string }
}

/**
 * Fallback when the On This Day feed is unavailable: parse the English
 * Wikipedia "Month Day" page and extract list items from Events / Births / Deaths.
 * Same-year list items are exact-date; other years stay anniversary.
 */
function extractListItems(html: string, sectionTitle: string): string[] {
  const headingRe = new RegExp(
    `<h[23][^>]*>\\s*(?:<span[^>]*>)?${sectionTitle}(?:</span>)?\\s*</h[23]>`,
    'i',
  )
  const match = headingRe.exec(html)
  if (!match || match.index == null) return []
  const from = html.slice(match.index)
  const nextHeading = from.search(/<h[23][\s>]/i)
  const block = nextHeading > 0 ? from.slice(0, nextHeading) : from.slice(0, 12000)
  const liRe = /<li\b[^>]*>([\s\S]*?)<\/li>/gi
  const items: string[] = []
  let m: RegExpExecArray | null
  while ((m = liRe.exec(block)) && items.length < 12) {
    const text = m[1]
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim()
    if (text.length > 20) items.push(text)
  }
  return items
}

function monthName(date: Date): string {
  return date.toLocaleString('en-US', { month: 'long' })
}

export const wikipediaActionProvider: HistoryProvider = {
  id: 'wikipedia-action',
  async fetchForDate(date: Date): Promise<ProviderResult> {
    const { mm, dd } = monthDayPath(date)
    const title = `${monthName(date)}_${Number(dd)}`
    const url =
      `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(title)}` +
      `&prop=text&format=json&origin=*`
    try {
      const res = await fetchWithTimeout(url, {
        headers: {
          Accept: 'application/json',
          'Api-User-Agent':
            'TheDayIWasBorn/1.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)',
        },
      })
      if (!res.ok) {
        return { provider: 'wikipedia-action', items: [], error: `HTTP ${res.status}` }
      }
      const data = (await res.json()) as WikiParseResponse
      if (data.error || !data.parse?.text?.['*']) {
        return {
          provider: 'wikipedia-action',
          items: [],
          error: data.error?.info ?? 'Parse empty',
        }
      }
      const html = data.parse.text['*']
      const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`
      const selectedYear = date.getFullYear()
      const mapped: HistoryItem[] = []
      const push = (texts: string[], category: HistoryItem['category']) => {
        texts.forEach((text, index) => {
          const yearMatch = /^(\d{1,4})\s*[–—-]\s*/.exec(text)
          const year = yearMatch ? Number(yearMatch[1]) : undefined
          mapped.push({
            id: `wikipedia-action:${category}:${mm}-${dd}:${index}`,
            title: text,
            year,
            month: Number(mm),
            day: Number(dd),
            precision: year === selectedYear ? 'exact-date' : 'anniversary',
            category,
            source: 'Wikipedia Action API',
            sourceUrl: pageUrl,
          })
        })
      }
      push(extractListItems(html, 'Events'), 'events')
      push(extractListItems(html, 'Births'), 'births')
      push(extractListItems(html, 'Deaths'), 'deaths')
      push(extractListItems(html, 'Holidays and observances'), 'holidays')
      return { provider: 'wikipedia-action', items: mapped }
    } catch (err) {
      return {
        provider: 'wikipedia-action',
        items: [],
        error: err instanceof Error ? err.message : 'Network error',
      }
    }
  },
}
