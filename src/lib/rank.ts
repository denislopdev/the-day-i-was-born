import { haversineKm, isValidLatLng, type LatLng } from './geo'
import type { HistoryItem } from '../types/history'

export type RankedItem = HistoryItem & {
  distanceKm?: number
  proximity:
    | 'city'
    | 'near'
    | 'regional'
    | 'country'
    | 'international'
    | 'unknown'
}

function itemPoint(item: HistoryItem): LatLng | null {
  if (item.place?.status === 'located' && isValidLatLng(item.place)) {
    return { lat: item.place.lat, lng: item.place.lng }
  }
  return null
}

function sameCountry(item: HistoryItem, country?: string): boolean {
  if (!country) return false
  const itemCountry = item.place?.country || item.place?.label || ''
  return itemCountry.toLowerCase().includes(country.toLowerCase())
}

/**
 * Rank exact-date items when a birthplace is known.
 * Unlocated events stay in the list — never hide them for missing coordinates.
 */
export function rankByBirthplace(
  items: HistoryItem[],
  birth: (LatLng & { city?: string; country?: string }) | null,
): RankedItem[] {
  const ranked: RankedItem[] = items.map((item) => {
    const point = itemPoint(item)
    if (!birth || !point) {
      return { ...item, proximity: point ? 'international' : 'unknown' }
    }
    const distanceKm = haversineKm(birth, point)
    const cityMatch =
      Boolean(birth.city) &&
      Boolean(item.place?.city) &&
      item.place!.city!.toLowerCase() === birth.city!.toLowerCase()
    let proximity: RankedItem['proximity'] = 'international'
    if (cityMatch || distanceKm <= 25) proximity = 'city'
    else if (distanceKm <= 100) proximity = 'near'
    else if (distanceKm <= 500) proximity = 'regional'
    else if (sameCountry(item, birth.country)) proximity = 'country'
    return { ...item, distanceKm, proximity }
  })

  const order: Record<RankedItem['proximity'], number> = {
    city: 0,
    near: 1,
    regional: 2,
    country: 3,
    international: 4,
    unknown: 5,
  }

  return ranked.sort((a, b) => {
    const pr = order[a.proximity] - order[b.proximity]
    if (pr !== 0) return pr
    const ad = a.distanceKm ?? Number.POSITIVE_INFINITY
    const bd = b.distanceKm ?? Number.POSITIVE_INFINITY
    if (ad !== bd) return ad - bd
    return interestScore(b) - interestScore(a)
  })
}

export function interestScore(item: HistoryItem): number {
  let score = 0
  if (item.media?.url) score += 4
  if (item.summary && item.summary.length > 40) score += 2
  if (item.category === 'selected' || item.category === 'events') score += 2
  if (item.category === 'science') score += 1
  if (item.title.length > 40) score += 1
  return score
}

export function pickHighlight(items: HistoryItem[]): HistoryItem | null {
  const events = items.filter((i) => i.category !== 'births' && i.category !== 'deaths')
  const pool = events.length ? events : items
  if (!pool.length) return null
  return (
    [...pool].sort((a, b) => {
      const photo = Number(Boolean(b.media?.url)) - Number(Boolean(a.media?.url))
      if (photo !== 0) return photo
      return interestScore(b) - interestScore(a)
    })[0] ?? null
  )
}
