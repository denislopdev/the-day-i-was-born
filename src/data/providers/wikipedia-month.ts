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
    .replace(/&#8211;|&ndash;/gi, '–')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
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

/**
 * Year pages (when Month_YYYY redirects) nest each day's events under a date link.
 * Example: January 1 → Millennium celebrations. Only that day's nested list is used.
 */
export function extractYearPageDayHtml(
  html: string,
  month: string,
  day: number,
): string | null {
  const dayLink = new RegExp(
    `<a href="/wiki/${month}_${day}"[^>]*>\\s*${month}\\s+${day}\\s*</a>`,
    'i',
  )
  const match = dayLink.exec(html)
  if (!match || match.index == null) return null
  const after = html.slice(match.index + match[0].length)
  const nextDay = after.search(
    /<a href="\/wiki\/(?:January|February|March|April|May|June|July|August|September|October|November|December)_\d+"/i,
  )
  const window = nextDay >= 0 ? after.slice(0, nextDay) : after.slice(0, 4000)
  const nested = /<ul\b[^>]*>([\s\S]*?)<\/ul>/i.exec(window)
  return nested?.[1] ?? null
}

const SKIP_WIKI =
  /^(File|Category|Help|Special|Template|Wikipedia|Portal):/i

export function firstArticleUrl(html: string): string | undefined {
  const re = /href="(\/wiki\/[^"#]+)"/gi
  let match: RegExpExecArray | null
  while ((match = re.exec(html))) {
    const path = match[1]
    const title = decodeURIComponent(path.slice('/wiki/'.length))
    if (SKIP_WIKI.test(title)) continue
    if (/^\d{3,4}$/.test(title)) continue
    if (
      /^(January|February|March|April|May|June|July|August|September|October|November|December)(_\d{1,2}(,_?\d{3,4})?)?$/i.test(
        title,
      )
    ) {
      continue
    }
    if (/_\d{4}$/.test(title) && /^(January|February|March|April|May|June|July|August|September|October|November|December)_/i.test(title)) {
      continue
    }
    return `https://en.wikipedia.org${path}`
  }
  return undefined
}

export function itemsFromDaySection(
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
  while ((match = liRe.exec(sectionHtml)) && items.length < 24) {
    const html = match[1]
    const raw = cleanListText(html)
    if (raw.length < 24) continue
    const died = /^(died|deaths?)\s*:/i.test(raw)
    const born = /^(born|births?)\s*:/i.test(raw)
    const category = died ? 'deaths' : born ? 'births' : 'events'
    const title = raw.replace(/^(died|born)\s*:\s*/i, '')
    if (/^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}\b/i.test(title)) {
      const sameDay = new RegExp(`^${monthName(date)}\\s+${date.getDate()}\\b`, 'i')
      if (!sameDay.test(title)) continue
    }
    const articleUrl = firstArticleUrl(html)
    const previous = items[items.length - 1]
    if (!articleUrl && !born && !died && previous && previous.category === 'events') {
      previous.summary = [previous.summary || previous.title, title].join(' ')
      continue
    }
    items.push({
      id: `wikipedia-month:${category}:${year}-${mm}-${dd}:${index}`,
      title,
      summary: title,
      year,
      month: Number(mm),
      day: Number(dd),
      precision: 'exact-date',
      category,
      source: 'Wikipedia month chronicle',
      sourceUrl: articleUrl ?? pageUrl,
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
    const url =
      `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(page)}` +
      `&prop=text&format=json&origin=*&redirects=1`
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
      const html = data.parse.text['*']
      const section =
        extractDaySectionHtml(html, month, day, year) ??
        extractYearPageDayHtml(html, month, day)
      if (!section) {
        return { provider: 'wikipedia-month', items: [] }
      }
      const resolvedTitle = data.parse.title ?? page
      const resolvedUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(resolvedTitle.replace(/ /g, '_'))}`
      return {
        provider: 'wikipedia-month',
        items: itemsFromDaySection(section, date, resolvedUrl),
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
