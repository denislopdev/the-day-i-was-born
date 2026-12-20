import { toIsoDate } from './dates'
import type { HistoryItem, StoryEvent } from '../types/history'
import type { RankedItem } from './rank'

export function toStoryEvent(
  item: HistoryItem | RankedItem,
  date: Date,
): StoryEvent | null {
  if (item.precision !== 'exact-date' || item.year !== date.getFullYear()) return null
  const month = item.month ?? date.getMonth() + 1
  const day = item.day ?? date.getDate()
  if (month !== date.getMonth() + 1 || day !== date.getDate()) return null

  const ranked = item as RankedItem
  const license = item.media?.license?.name
  return {
    id: item.id,
    date: toIsoDate(date),
    datePrecision: 'day',
    title: item.title,
    description: item.summary?.trim() || item.title,
    category: item.category,
    city: item.place?.city,
    country: item.place?.country,
    latitude: item.place?.status === 'located' ? item.place.lat : undefined,
    longitude: item.place?.status === 'located' ? item.place.lng : undefined,
    distanceKm: ranked.distanceKm,
    imageUrl: item.media?.url,
    imageCaption: item.media?.caption,
    imageCredit: item.media?.credit,
    imageLicense: license,
    sourceName: item.source,
    sourceUrl: item.sourceUrl,
  }
}

export function dedupeStoryEvents(events: StoryEvent[]): StoryEvent[] {
  const seen = new Set<string>()
  const out: StoryEvent[] = []
  for (const event of events) {
    const key = event.title.slice(0, 96).toLowerCase().replace(/\s+/g, ' ')
    if (seen.has(key)) continue
    seen.add(key)
    out.push(event)
  }
  return out
}
