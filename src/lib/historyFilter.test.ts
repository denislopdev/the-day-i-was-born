import { describe, expect, it } from 'vitest'
import type { HistoryItem } from '../types/history'
import {
  filterHistoryItems,
  hasExactDateItems,
  isDefaultDayItem,
} from './historyFilter'

function item(partial: Partial<HistoryItem> & Pick<HistoryItem, 'id' | 'precision'>): HistoryItem {
  return {
    title: partial.title ?? partial.id,
    category: partial.category ?? 'events',
    source: partial.source ?? 'test',
    ...partial,
  }
}

describe('historyFilter', () => {
  const exact1980 = item({
    id: 'exact',
    precision: 'exact-date',
    year: 1980,
    title: 'Exact 1980 event',
  })
  const anniversary1969 = item({
    id: 'ann',
    precision: 'anniversary',
    year: 1969,
    title: 'Other-year anniversary',
  })
  const anniversary1980 = item({
    id: 'ann-same-year-wrong-label',
    precision: 'anniversary',
    year: 1980,
    title: 'Should stay hidden until providers upgrade label',
  })
  const year1980 = item({
    id: 'year',
    precision: 'year',
    year: 1980,
    category: 'culture',
    title: 'Year context 1980',
  })
  const year1990 = item({
    id: 'year-other',
    precision: 'year',
    year: 1990,
    category: 'culture',
    title: 'Year context 1990',
  })

  it('default view keeps exact-date and same-year context only', () => {
    expect(isDefaultDayItem(exact1980, 1980)).toBe(true)
    expect(isDefaultDayItem(year1980, 1980)).toBe(true)
    expect(isDefaultDayItem(anniversary1969, 1980)).toBe(false)
    expect(isDefaultDayItem(anniversary1980, 1980)).toBe(false)
    expect(isDefaultDayItem(year1990, 1980)).toBe(false)
  })

  it('filters exact-only by default and includes anniversaries when opted in', () => {
    const all = [exact1980, anniversary1969, year1980, year1990]
    expect(
      filterHistoryItems(all, { selectedYear: 1980, includeOtherYears: false }).map((i) => i.id),
    ).toEqual(['exact', 'year'])
    expect(
      filterHistoryItems(all, { selectedYear: 1980, includeOtherYears: true }).map((i) => i.id),
    ).toEqual(['exact', 'ann', 'year', 'year-other'])
  })

  it('detects whether any exact-date items exist', () => {
    expect(hasExactDateItems([anniversary1969, year1980])).toBe(false)
    expect(hasExactDateItems([exact1980, anniversary1969])).toBe(true)
  })
})
