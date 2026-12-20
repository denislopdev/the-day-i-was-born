import { fetchOnce } from '../lib/fetch'
import { isLikelyPhotograph } from '../lib/media'
import type { HistoryItem, HistoryMedia } from '../types/history'

type WikiSummary = {
  type?: string
  title?: string
  extract?: string
  description?: string
  thumbnail?: { source?: string }
  originalimage?: { source?: string }
  content_urls?: { desktop?: { page?: string } }
}

const headers = {
  Accept: 'application/json',
  'Api-User-Agent':
    'TheDayIWasBorn/1.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)',
}

export function wikiTitleFromUrl(url?: string): string | null {
  if (!url) return null
  const match = /wikipedia\.org\/wiki\/([^?#]+)/i.exec(url)
  if (!match) return null
  const title = decodeURIComponent(match[1])
  if (/^(File|Category|Help|Special|Template|Wikipedia):/i.test(title)) return null
  if (
    /^(January|February|March|April|May|June|July|August|September|October|November|December)(_\d{1,2})?(_\d{3,4})?$/i.test(
      title,
    )
  ) {
    return null
  }
  if (/^\d{3,4}$/.test(title)) return null
  return title
}

function mediaFromSummary(summary: WikiSummary): HistoryMedia | undefined {
  const url = summary.originalimage?.source || summary.thumbnail?.source
  if (!url || !isLikelyPhotograph(url, summary.title)) return undefined
  return {
    url,
    thumbUrl: summary.thumbnail?.source,
    caption: summary.title,
    credit: 'Wikipedia',
    license: {
      name: 'See source page for license',
      url: summary.content_urls?.desktop?.page,
    },
    sourcePageUrl: summary.content_urls?.desktop?.page,
  }
}

async function fetchSummary(title: string, signal?: AbortSignal): Promise<WikiSummary | null> {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
  try {
    const res = await fetchOnce(`wiki-summary:${title}`, url, { headers, signal }, 8_000)
    if (!res.ok) return null
    const data = (await res.json()) as WikiSummary
    if (data.type && data.type !== 'standard') return null
    return data
  } catch {
    return null
  }
}

function applySummary(item: HistoryItem, summary: WikiSummary): HistoryItem {
  const media =
    item.media?.url && isLikelyPhotograph(item.media.url, item.media.caption)
      ? item.media
      : mediaFromSummary(summary) ?? item.media
  const extract = summary.extract?.trim()
  const shortTitle = item.title.trim().length < 90 || item.category === 'births' || item.category === 'deaths'
  return {
    ...item,
    summary: item.summary || (shortTitle ? extract || summary.description : item.summary),
    media,
    sourceUrl: item.sourceUrl || summary.content_urls?.desktop?.page,
  }
}

async function mapPool<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const out: R[] = new Array(items.length)
  let next = 0
  async function run() {
    while (next < items.length) {
      const index = next
      next += 1
      out[index] = await worker(items[index]!)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()))
  return out
}

/** Fill missing photographs and short extracts from the linked Wikipedia article. */
export async function enrichHistoryItems(
  items: HistoryItem[],
  signal?: AbortSignal,
): Promise<HistoryItem[]> {
  return mapPool(items, 3, async (item) => {
    if (signal?.aborted) return item
    const needsPhoto = !item.media?.url || !isLikelyPhotograph(item.media.url, item.media.caption)
    const needsSummary = !item.summary
    if (!needsPhoto && !needsSummary) return item
    const title = wikiTitleFromUrl(item.sourceUrl)
    if (!title) return item
    const summary = await fetchSummary(title, signal)
    if (!summary) return item
    return applySummary(item, summary)
  })
}
