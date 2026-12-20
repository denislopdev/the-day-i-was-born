const NON_PHOTO =
  /flag[_ ]of|coat[_ ]of[_ ]arms|seal[_ ]of|emblem|logo|icon|symbol|insignia|locator|map[_ ]of|location[_ ]map|wiki(?:pedia)?[-_ ]?logo|\.svg/i

import type { HistoryItem, HistoryMedia } from '../types/history'

/** Keep photographs; drop flags, seals, logos, maps, and other non-photo marks. */
export function isLikelyPhotograph(url?: string, label?: string): boolean {
  if (!url) return false
  const haystack = `${url} ${label ?? ''}`
  return !NON_PHOTO.test(haystack)
}

/**
 * Caption an image without treating the birth or event year as the photo year.
 * A year is printed only when the photograph itself is dated to that year.
 */
export function photoCreditLine(item: HistoryItem, photo: HistoryMedia): string {
  const name = photo.caption?.replace(/_/g, ' ').trim()
  const portrait = item.category === 'births' || item.category === 'deaths'
  const datedToEvent =
    photo.takenYear != null && item.year != null && photo.takenYear === item.year
  const kind = portrait
    ? datedToEvent
      ? `Portrait from ${photo.takenYear}`
      : 'Portrait, photograph year unknown'
    : datedToEvent
      ? `Photograph from ${photo.takenYear}`
      : 'Photograph, date unknown — not shown as taken on this day'
  return [name, kind, photo.credit, photo.license?.name].filter(Boolean).join(' · ')
}
