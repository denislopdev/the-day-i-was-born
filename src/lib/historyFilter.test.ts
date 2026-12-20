import { describe, expect, it } from 'vitest'
import type { HistoryItem } from '../types/history'
import {
  assertExactDayOnly,
  assertExactYearOnly,
  filterExactDateItems,
  filterHistoryItems,
  hasExactDateItems,
  isDefaultDayItem,
  isExactSelectedDay,
  partitionExactAndContext,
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
    month: 9,
    day: 15,
    category: 'events',
    title: 'Exact 1980 event',
  })
  const birth1939 = item({
    id: 'birth-1939',
    precision: 'anniversary',
    year: 1939,
    month: 9,
    day: 15,
    category: 'births',
    title: 'Other year birth must stay hidden',
  })
  const year1980 = item({
    id: 'year',
    precision: 'year',
    year: 1980,
    category: 'press',
    title: 'Year context 1980',
  })
  const otherDay = item({
    id: 'other-day',
    precision: 'exact-date',
    year: 1980,
    month: 9,
    day: 16,
    title: 'Wrong day',
  })

  it('keeps only the exact selected day, month, and year', () => {
    const selected = { year: 1980, month: 9, day: 15 }
    expect(isExactSelectedDay(exact1980, selected)).toBe(true)
    expect(isExactSelectedDay(birth1939, selected)).toBe(false)
    expect(isExactSelectedDay(year1980, selected)).toBe(false)
    expect(isExactSelectedDay(otherDay, selected)).toBe(false)
    const exact = filterExactDateItems([exact1980, birth1939, year1980, otherDay], selected)
    expect(exact.map((i) => i.id)).toEqual(['exact'])
    expect(assertExactDayOnly(exact, selected)).toBe(true)
  })

  it('default view keeps same-year items and hides other years', () => {
    expect(isDefaultDayItem(exact1980, 1980)).toBe(true)
    expect(isDefaultDayItem(birth1939, 1980)).toBe(false)
    const visible = filterHistoryItems([exact1980, birth1939, year1980], {
      selectedYear: 1980,
      includeOtherYears: false,
    })
    expect(visible.map((i) => i.id).sort()).toEqual(['exact', 'year'])
    expect(assertExactYearOnly(visible, 1980)).toBe(true)
  })

  it('detects exact-date items for the selected year', () => {
    expect(hasExactDateItems([year1980], 1980)).toBe(false)
    expect(hasExactDateItems([exact1980, birth1939], 1980)).toBe(true)
  })

  it('partitions exact-day facts from same-year context', () => {
    const { exact, context } = partitionExactAndContext([exact1980, year1980])
    expect(exact.map((i) => i.id)).toEqual(['exact'])
    expect(context.map((i) => i.id)).toEqual(['year'])
  })
})
