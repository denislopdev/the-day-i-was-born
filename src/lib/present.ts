import type { HistoryItem } from '../types/history'

const STOP = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'were',
  'was',
  'are',
  'his',
  'her',
  'their',
  'after',
  'before',
  'into',
  'over',
  'under',
])

export function fullSourceText(item: HistoryItem): string {
  const title = item.title.trim()
  const summary = item.summary?.trim()
  if (!summary || summary === title) return title
  if (summary.includes(title) || title.includes(summary)) {
    return summary.length >= title.length ? summary : title
  }
  if (title.length > 100 && !titlesLookRelated(title, summary)) return title
  return `${title} ${summary}`.replace(/\s+/g, ' ').trim()
}

export function personName(item: HistoryItem): string {
  const raw = item.title.replace(/^(born|died|births?|deaths?)\s*:\s*/i, '').trim()
  const name = raw.split(/[,;]/)[0]?.trim()
  return name || raw
}

function clipWords(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const sliced = clean.slice(0, max)
  const cut = sliced.lastIndexOf(' ')
  return `${(cut > 40 ? sliced.slice(0, cut) : sliced).replace(/[.,;:]+$/, '')}…`
}

export function eventHeadline(item: HistoryItem): string {
  if (item.category === 'births' || item.category === 'deaths') return personName(item)
  const text = item.title.replace(/\s+/g, ' ').trim()
  const sentence = (text.split(/(?<=[.!?])\s/)[0] ?? text).replace(/\.$/, '')
  if (sentence.length <= 140) return sentence
  const window = sentence.slice(0, 118)
  const comma = Math.max(window.lastIndexOf(','), window.lastIndexOf(';'), window.lastIndexOf(':'))
  if (comma >= 48) return sentence.slice(0, comma).trim()
  return clipWords(sentence, 108).replace(/…$/, '')
}

export function eventLede(item: HistoryItem): string | null {
  if (item.category === 'births' || item.category === 'deaths') {
    const raw = item.title.replace(/^(born|died|births?|deaths?)\s*:\s*/i, '').trim()
    const name = personName(item)
    const rest = raw.startsWith(name) ? raw.slice(name.length).replace(/^[\s,;:—-]+/, '') : ''
    const extra =
      !rest && item.summary && item.summary !== item.title ? item.summary : ''
    const text = [rest, extra].filter(Boolean).join(' ')
    return text ? clipWords(text, 160) : null
  }

  const full = fullSourceText(item)
  const headline = eventHeadline(item)
  let rest = full
  if (full.toLowerCase().startsWith(headline.replace(/…$/, '').toLowerCase())) {
    rest = full.slice(headline.replace(/…$/, '').length).replace(/^[\s.,;:—-]+/, '')
  } else if (item.summary && item.summary !== item.title) {
    rest = item.summary
  } else if (item.title.length > headline.length) {
    rest = item.title.slice(Math.min(item.title.length, 40)).trim()
  }
  if (!rest || rest === headline) return null
  return clipWords(rest, 220)
}

function stem(word: string): string {
  return word
    .replace(/tranquillity/g, 'tranquility')
    .replace(/(ing|ed|es|s)$/g, '')
}

function tokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .map(stem)
      .filter((word) => word.length > 3 && !STOP.has(word)),
  )
}

export function titlesLookRelated(a: string, b: string): boolean {
  const left = tokens(a)
  const right = tokens(b)
  if (!left.size || !right.size) return false
  let shared = 0
  let distinctive = false
  for (const word of left) {
    if (!right.has(word)) continue
    shared += 1
    if (word.length >= 5) distinctive = true
  }
  const overlap = shared / Math.min(left.size, right.size)
  return distinctive && shared >= 3 && overlap >= 0.28
}
