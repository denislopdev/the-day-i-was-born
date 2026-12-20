import { cacheGet, cacheSet } from '../../lib/cache'
import { fetchWithTimeout } from '../../lib/fetch'

export type ChartHit = {
  title: string
  artist: string
  chartCountry: string
  chartName: string
  weekLabel: string
  sourceUrl: string
  listenUrl?: string
}

type ParseResponse = {
  parse?: { title?: string; text?: { '*': string } }
  error?: { info?: string }
}

function clean(html: string): string {
  return html
    .replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

function monthName(date: Date): string {
  return date.toLocaleString('en-US', { month: 'long' })
}

/** Billboard weeks are dated by issue; pick the latest issue on or before the birth date. */
export function pickChartWeek(
  rows: Array<{ month: number; day: number; title: string; artist: string }>,
  date: Date,
): { month: number; day: number; title: string; artist: string } | null {
  const target = (date.getMonth() + 1) * 40 + date.getDate()
  let best: (typeof rows)[0] | null = null
  let bestKey = -1
  for (const row of rows) {
    const key = row.month * 40 + row.day
    if (key <= target && key >= bestKey) {
      best = row
      bestKey = key
    }
  }
  return best
}

export function parseBillboardRows(
  html: string,
): Array<{ month: number; day: number; title: string; artist: string; monthName: string }> {
  const rows: Array<{ month: number; day: number; title: string; artist: string; monthName: string }> = []
  const tableMatch = /<table[\s\S]*?<\/table>/i.exec(html)
  const table = tableMatch?.[0] ?? html
  const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi
  let tr: RegExpExecArray | null
  let lastTitle = ''
  let lastArtist = ''
  while ((tr = trRe.exec(table))) {
    const cells = [...tr[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((m) => clean(m[1]))
    if (cells.length < 2) continue
    const dateCell = cells.find((c) =>
      /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}$/i.test(
        c,
      ),
    )
    if (!dateCell) continue
    const dm = /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})$/i.exec(
      dateCell,
    )
    if (!dm) continue
    const quoted = cells.find((c) => /^".+"$/.test(c) || c.startsWith('"'))
    const title = (quoted ? quoted.replace(/^"|"$/g, '') : lastTitle).trim()
    const artistCandidate = cells.find(
      (c) => c !== dateCell && c !== quoted && !/^\d+$/.test(c) && c.length > 1 && !/^\[\d+\]$/.test(c),
    )
    const artist = (artistCandidate ?? lastArtist).trim()
    if (!title || !artist) continue
    lastTitle = title
    lastArtist = artist
    const monthIndex = new Date(`${dm[1]} 1, 2000`).getMonth() + 1
    rows.push({
      month: monthIndex,
      day: Number(dm[2]),
      title,
      artist,
      monthName: dm[1],
    })
  }
  return rows
}

async function parseWikiPage(page: string): Promise<{ html: string; url: string } | null> {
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
            'TheDayIWasBorn/2.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)',
        },
      },
      12_000,
    )
    if (!res.ok) return null
    const data = (await res.json()) as ParseResponse
    const html = data.parse?.text?.['*']
    if (!html) return null
    const title = data.parse?.title ?? page
    return { html, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}` }
  } catch {
    return null
  }
}

/**
 * US Billboard Hot 100 number-one for the chart week, from Wikipedia's sourced lists.
 * Never labeled as a worldwide chart. Returns null when the year list cannot be parsed.
 */
export async function fetchBillboardForDate(date: Date): Promise<ChartHit | null> {
  const year = date.getFullYear()
  if (year < 1958) return null
  const cacheKey = `chart:us:${year}-${date.getMonth() + 1}-${date.getDate()}`
  const cached = cacheGet<ChartHit>(cacheKey)
  if (cached) return cached

  const page = `List of Billboard Hot 100 number ones of ${year}`
  const parsed = await parseWikiPage(page)
  if (!parsed) return null
  const rows = parseBillboardRows(parsed.html)
  const hit = pickChartWeek(rows, date)
  if (!hit) return null
  const result: ChartHit = {
    title: hit.title,
    artist: hit.artist,
    chartCountry: 'United States',
    chartName: 'Billboard Hot 100',
    weekLabel: `${monthName(new Date(year, hit.month - 1, hit.day))} ${hit.day}, ${year} chart week`,
    sourceUrl: parsed.url,
    listenUrl: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(`${hit.title} ${hit.artist}`)}`,
  }
  cacheSet(cacheKey, result)
  return result
}
