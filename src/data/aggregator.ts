import { cacheGet, cacheSet } from '../lib/cache'
import { sortByPrecisionThenYear } from '../lib/precision'
import { toIsoDate } from '../lib/dates'
import type { HistoryBundle, HistoryItem } from '../types/history'
import { locProvider } from './providers/loc'
import { offlineProvider } from './providers/offline'
import type { HistoryProvider } from './providers/types'
import { wikimediaProvider } from './providers/wikimedia'
import { wikipediaActionProvider } from './providers/wikipedia-action'

const primaryProviders: HistoryProvider[] = [wikimediaProvider, locProvider, offlineProvider]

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
  return sortByPrecisionThenYear(out)
}

export async function fetchHistoryForDate(
  date: Date,
  options?: { skipCache?: boolean; providers?: HistoryProvider[] },
): Promise<HistoryBundle> {
  const iso = toIsoDate(date)
  const cacheKey = `history:${iso}`
  if (!options?.skipCache) {
    const cached = cacheGet<HistoryBundle>(cacheKey)
    if (cached) return cached
  }

  const providers = options?.providers ?? primaryProviders
  const results = await Promise.all(providers.map((p) => p.fetchForDate(date)))

  let items = mergeItems(results.map((r) => r.items))
  const errors = results
    .filter((r) => r.error)
    .map((r) => ({ provider: r.provider, message: r.error! }))
  const used = results.filter((r) => r.items.length > 0).map((r) => r.provider)

  // Fallback: Wikipedia Action API only when On This Day returned nothing usable.
  const hasAnniversary = items.some(
    (i) => i.precision === 'anniversary' || i.precision === 'exact-date',
  )
  if (!hasAnniversary) {
    const fallback = await wikipediaActionProvider.fetchForDate(date)
    if (fallback.items.length) {
      items = mergeItems([items, fallback.items])
      used.push(fallback.provider)
    } else if (fallback.error) {
      errors.push({ provider: fallback.provider, message: fallback.error })
    }
  }

  const bundle: HistoryBundle = {
    date: iso,
    fetchedAt: new Date().toISOString(),
    items,
    providers: [...new Set(used)],
    errors,
  }
  cacheSet(cacheKey, bundle)
  return bundle
}

export function itemsByCategory(bundle: HistoryBundle): Record<string, HistoryItem[]> {
  const map: Record<string, HistoryItem[]> = {}
  for (const item of bundle.items) {
    ;(map[item.category] ??= []).push(item)
  }
  return map
}
