import type { HistoryItem } from '../types/history'
import { fullSourceText, titlesLookRelated } from './present'

function articleKey(url?: string): string | null {
  if (!url) return null
  const match = /wikipedia\.org\/wiki\/([^?#]+)/i.exec(url)
  if (!match) return null
  const title = decodeURIComponent(match[1]).replace(/_/g, ' ')
  if (
    /^(January|February|March|April|May|June|July|August|September|October|November|December)\b/i.test(
      title,
    )
  ) {
    return null
  }
  if (/^\d{3,4}$/.test(title)) return null
  return title.toLowerCase()
}

function richer(a: HistoryItem, b: HistoryItem): HistoryItem {
  const score = (item: HistoryItem) =>
    (item.media?.url ? 8 : 0) +
    (item.summary ? 3 : 0) +
    (articleKey(item.sourceUrl) ? 2 : 0) +
    Math.min(fullSourceText(item).length, 400) / 200
  const primary = score(a) >= score(b) ? a : b
  const secondary = primary === a ? b : a
  const longer = fullSourceText(secondary)
  return {
    ...primary,
    summary:
      primary.summary && primary.summary.length >= longer.length
        ? primary.summary
        : longer !== primary.title
          ? longer
          : primary.summary,
    media: primary.media ?? secondary.media,
    sourceUrl: articleKey(primary.sourceUrl) ? primary.sourceUrl : secondary.sourceUrl ?? primary.sourceUrl,
    place: primary.place ?? secondary.place,
  }
}

function storyKind(item: HistoryItem): string {
  if (
    item.category === 'selected' ||
    item.category === 'events' ||
    item.category === 'science' ||
    item.category === 'culture' ||
    item.category === 'press'
  ) {
    return 'events'
  }
  return item.category
}

function related(a: HistoryItem, b: HistoryItem): boolean {
  if (storyKind(a) !== storyKind(b)) return false
  if (a.year != null && b.year != null && a.year !== b.year) return false
  const left = articleKey(a.sourceUrl)
  const right = articleKey(b.sourceUrl)
  if (left && right && left === right) return true
  return titlesLookRelated(a.title, b.title)
}

/** Collapse the same exact-day story told by two sources. */
export function collapseRelatedItems(items: HistoryItem[]): HistoryItem[] {
  const out: HistoryItem[] = []
  for (const item of items) {
    const index = out.findIndex((existing) => related(existing, item))
    if (index === -1) out.push(item)
    else out[index] = richer(out[index]!, item)
  }
  return out
}
