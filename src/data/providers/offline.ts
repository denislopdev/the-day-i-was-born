import { siteConfig } from '../../config/site'
import { fetchWithTimeout } from '../../lib/fetch'
import type { HistoryItem } from '../../types/history'
import type { HistoryProvider, ProviderResult } from './types'

export type OfflinePack = {
  version: number
  generatedAt: string
  note: string
  yearContext: Array<{
    year: number
    title: string
    summary?: string
    sourceUrl?: string
  }>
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
 * Offline / build-time layer: year-level context only.
 * Never claims anniversary precision. Empty when the year is absent.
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
    const matches = pack.yearContext.filter((e) => e.year === year)
    const items: HistoryItem[] = matches.map((e, index) => ({
      id: `offline:year:${year}:${index}`,
      title: e.title,
      summary: e.summary,
      year,
      precision: 'year',
      category: 'culture',
      source: 'Offline curated year context',
      sourceUrl: e.sourceUrl,
    }))
    return { provider: 'offline-json', items }
  },
}
