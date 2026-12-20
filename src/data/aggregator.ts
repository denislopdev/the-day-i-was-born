import { cacheGet, cacheSet } from '../lib/cache'
import { sortByPrecisionThenYear } from '../lib/precision'
import { toIsoDate } from '../lib/dates'
import { collapseRelatedItems } from '../lib/related'
import type { HistoryBundle, HistoryItem } from '../types/history'
import { locProvider } from './providers/loc'
import { offlineProvider } from './providers/offline'
import type { HistoryProvider } from './providers/types'
import { wikidataProvider } from './providers/wikidata'
import { wikimediaProvider } from './providers/wikimedia'
import { wikipediaActionProvider } from './providers/wikipedia-action'
import { wikipediaMonthProvider } from './providers/wikipedia-month'
import { wikipediaYearProvider } from './providers/wikipedia-year'

const primaryProviders: HistoryProvider[] = [
  wikimediaProvider,
  wikipediaMonthProvider,
  wikidataProvider,
  wikipediaYearProvider,
  locProvider,
  offlineProvider,
]

function dedupeKey(item: HistoryItem): string {
  return `${item.category}|${item.year ?? ''}|${item.title.slice(0, 80).toLowerCase()}`
}

function mergeItems(groups: HistoryItem[][]): HistoryItem[] {
  const seen = new Set<string>()
  const out: HistoryItem[] = []
  for (const group of groups) {
    for (const item of group) {
      const key = dedupeKey(item)
      if (seen.has(key)) continue
      seen.add(key)
      out.push(item)
    }
  }
  return collapseRelatedItems(sortByPrecisionThenYear(out))
}

export type FetchHistoryOptions = {
  skipCache?: boolean
  providers?: HistoryProvider[]
  signal?: AbortSignal
  onProgress?: (bundle: HistoryBundle) => void
}

function snapshot(
  date: Date,
  items: HistoryItem[],
  used: string[],
  errors: Array<{ provider: string; message: string }>,
): HistoryBundle {
  return {
    date: toIsoDate(date),
    fetchedAt: new Date().toISOString(),
    items,
    providers: [...new Set(used)],
    errors,
  }
}

export async function fetchHistoryForDate(
  date: Date,
  options?: FetchHistoryOptions,
): Promise<HistoryBundle> {
  const iso = toIsoDate(date)
  const cacheKey = `history:v2:${iso}`
  if (!options?.skipCache) {
    const cached = cacheGet<HistoryBundle>(cacheKey)
    if (cached) {
      options?.onProgress?.(cached)
      return cached
    }
  }

  const providers = options?.providers ?? primaryProviders
  const collected: HistoryItem[][] = providers.map(() => [])
  const errors: Array<{ provider: string; message: string }> = []
  const used: string[] = []

  await Promise.all(
    providers.map(async (provider, index) => {
      if (options?.signal?.aborted) return
      const result = await provider.fetchForDate(date)
      if (options?.signal?.aborted) return
      collected[index] = result.items
      if (result.error) errors.push({ provider: result.provider, message: result.error })
      if (result.items.length > 0) used.push(result.provider)
      options?.onProgress?.(snapshot(date, mergeItems(collected), used, errors))
    }),
  )

  if (options?.signal?.aborted) {
    return snapshot(date, mergeItems(collected), used, errors)
  }

  let items = mergeItems(collected)
  const selectedYear = date.getFullYear()
  const hasExactDay = items.some(
    (i) => i.precision === 'exact-date' && i.year === selectedYear && i.category !== 'births',
  )
  if (!hasExactDay && !options?.providers) {
    const fallback = await wikipediaActionProvider.fetchForDate(date)
    if (fallback.items.length) {
      items = mergeItems([items, fallback.items])
      used.push(fallback.provider)
    } else if (fallback.error) {
      errors.push({ provider: fallback.provider, message: fallback.error })
    }
  }

  const bundle = snapshot(date, items, used, errors)
  cacheSet(cacheKey, bundle)
  options?.onProgress?.(bundle)
  return bundle
}

export function itemsByCategory(bundle: HistoryBundle): Record<string, HistoryItem[]> {
  const map: Record<string, HistoryItem[]> = {}
  for (const item of bundle.items) {
    ;(map[item.category] ??= []).push(item)
  }
  return map
}
