import { siteConfig } from '../../config/site'
import { monthDayPath } from '../../lib/dates'
import { fetchWithTimeout } from '../../lib/fetch'
import type { HistoryCategory, HistoryItem } from '../../types/history'
import type { HistoryProvider, ProviderResult } from './types'

export type OfflineExactEntry = {
  date: string // YYYY-MM-DD
  title: string
  summary?: string
  category?: HistoryCategory
  sourceUrl?: string
}

export type OfflinePack = {
  version: number
  generatedAt: string
  note: string
  yearContext: Array<{
    year: number
    title: string
    summary?: string
    sourceUrl?: string
    category?: HistoryCategory
  }>
  exactDates?: OfflineExactEntry[]
}

let packPromise: Promise<OfflinePack | null> | null = null

async function loadPack(): Promise<OfflinePack | null> {
  if (!packPromise) {
    packPromise = (async () => {
      try {
        const url = `${siteConfig.basePath}offline/year-context.json`
        const res = await fetchWithTimeout(url, {}, 5_000)
        if (!res.ok) return null
        return (await res.json()) as OfflinePack
      } catch {
        return null
      }
    })()
  }
  return packPromise
}

/** Reset cached pack (tests). */
export function resetOfflinePackCache(): void {
  packPromise = null
}

/**
 * Offline / build-time layer: curated year context + sparse exact-date packs.
 * Never invents facts — absent years/dates yield empty offline results.
 */
export const offlineProvider: HistoryProvider = {
  id: 'offline-json',
  async fetchForDate(date: Date): Promise<ProviderResult> {
    const pack = await loadPack()
    if (!pack) {
      return {
        provider: 'offline-json',
        items: [],
        error: 'Offline pack unavailable',
      }
    }
    const year = date.getFullYear()
    const { mm, dd } = monthDayPath(date)
    const iso = `${year}-${mm}-${dd}`

    const yearItems: HistoryItem[] = pack.yearContext
      .filter((e) => e.year === year)
      .map((e, index) => ({
        id: `offline:year:${year}:${index}`,
        title: e.title,
        summary: e.summary,
        year,
        precision: 'year' as const,
        category: e.category ?? 'culture',
        source: 'Offline curated year context',
        sourceUrl: e.sourceUrl,
      }))

    const exactItems: HistoryItem[] = (pack.exactDates ?? [])
      .filter((e) => e.date === iso)
      .map((e, index) => ({
        id: `offline:exact:${iso}:${index}`,
        title: e.title,
        summary: e.summary,
        year,
        month: Number(mm),
        day: Number(dd),
        precision: 'exact-date' as const,
        category: e.category ?? 'events',
        source: 'Offline curated exact date',
        sourceUrl: e.sourceUrl,
      }))

    return { provider: 'offline-json', items: [...exactItems, ...yearItems] }
  },
}
