import { monthDayPath } from '../../lib/dates'
import { fetchWithTimeout } from '../../lib/fetch'
import type { HistoryItem } from '../../types/history'
import type { HistoryProvider, ProviderResult } from './types'

type WikiParseResponse = {
  parse?: {
    title?: string
    text?: { '*': string }
  }
  error?: { info?: string }
}

function monthName(date: Date): string {
  return date.toLocaleString('en-US', { month: 'long' })
}

function cleanListText(html: string): string {
  return html
    .replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#91;.*?&#93;/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Extract the day's section from a Wikipedia "Month YYYY" page
 * (e.g. April_1980 → heading "April 9, 1980 …").
 */
export function extractDaySectionHtml(
  html: string,
  month: string,
  day: number,
  year: number,
): string | null {
  // Wikipedia ids look like April_9,_1980_(Wednesday)
  const idCore = `${month}_${day},_${year}`.replace(/ /g, '_')
  // Modern Vector markup wraps headings in mw-heading.
  const mwRe = new RegExp(
    `<div class="mw-heading mw-heading2">\\s*<h2[^>]*id="${idCore}[^"]*"[^>]*>[\\s\\S]*?</h2>[\\s\\S]*?</div>([\\s\\S]*?)(?=<div class="mw-heading mw-heading2">|$)`,
    'i',
  )
  const mw = mwRe.exec(html)
  if (mw?.[1]) return mw[1]

  const plainRe = new RegExp(
    `<h2[^>]*id="${idCore}[^"]*"[^>]*>[\\s\\S]*?</h2>([\\s\\S]*?)(?=<h2[\\s>]|$)`,
    'i',
  )
  const plain = plainRe.exec(html)
  if (plain?.[1]) return plain[1]

  // Fallback: visible heading text "April 9, 1980"
  const label = `${month} ${day}, ${year}`
  const textRe = new RegExp(
    `<h2[^>]*>[\\s\\S]*?${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?</h2>([\\s\\S]*?)(?=<h2[\\s>]|$)`,
    'i',
  )
  const byText = textRe.exec(html)
  return byText?.[1] ?? null
}

function mapSectionItems(
  sectionHtml: string,
  date: Date,
  pageUrl: string,
): HistoryItem[] {
  const year = date.getFullYear()
  const { mm, dd } = monthDayPath(date)
  const items: HistoryItem[] = []
  const liRe = /<li\b[^>]*>([\s\S]*?)<\/li>/gi
  let match: RegExpExecArray | null
  let index = 0
  while ((match = liRe.exec(sectionHtml)) && items.length < 16) {
    const raw = cleanListText(match[1])
    if (raw.length < 40) continue
    const died = /^died\s*:/i.test(raw)
    const born = /^born\s*:/i.test(raw)
    const category = died ? 'deaths' : born ? 'births' : 'events'
    const title = raw.replace(/^(died|born)\s*:\s*/i, '')
    items.push({
      id: `wikipedia-month:${category}:${year}-${mm}-${dd}:${index}`,
      title,
      year,
      month: Number(mm),
      day: Number(dd),
      precision: 'exact-date',
      category,
      source: 'Wikipedia month chronicle',
      sourceUrl: pageUrl,
    })
    index += 1
  }
  return items
}

/**
 * Live CORS-safe pull from English Wikipedia "Month YYYY" chronicles.
 * When the page has a same-day heading, items are exact-date — not invented.
 */
export const wikipediaMonthProvider: HistoryProvider = {
  id: 'wikipedia-month',
  async fetchForDate(date: Date): Promise<ProviderResult> {
    const year = date.getFullYear()
    const month = monthName(date)
    const day = date.getDate()
    const page = `${month}_${year}`
    const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(page)}`
    const url =
      `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(page)}` +
      `&prop=text&format=json&origin=*`
    try {
      const res = await fetchWithTimeout(
        url,
        {
          headers: {
            Accept: 'application/json',
            'Api-User-Agent':
              'TheDayIWasBorn/1.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)',
          },
        },
        12_000,
      )
      if (!res.ok) {
        return { provider: 'wikipedia-month', items: [], error: `HTTP ${res.status}` }
      }
      const data = (await res.json()) as WikiParseResponse
      if (data.error || !data.parse?.text?.['*']) {
        return {
          provider: 'wikipedia-month',
          items: [],
          error: data.error?.info ?? 'Month page unavailable',
        }
      }
      const section = extractDaySectionHtml(data.parse.text['*'], month, day, year)
      if (!section) {
        return { provider: 'wikipedia-month', items: [] }
      }
      return {
        provider: 'wikipedia-month',
        items: mapSectionItems(section, date, pageUrl),
      }
    } catch (err) {
      return {
        provider: 'wikipedia-month',
        items: [],
        error: err instanceof Error ? err.message : 'Network error',
      }
    }
  },
}
