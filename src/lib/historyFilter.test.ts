import { describe, expect, it } from 'vitest'
import type { HistoryItem } from '../types/history'
import {
  assertExactYearOnly,
  filterHistoryItems,
  hasExactDateItems,
  isDefaultDayItem,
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
    category: 'events',
    title: 'Exact 1980 event',
  })
  const birth1939 = item({
    id: 'birth-1939',
    precision: 'anniversary',
    year: 1939,
    category: 'births',
    title: 'Sarah Upjohn (other year birth must stay hidden)',
  })
  const birth1939Mislabel = item({
    id: 'birth-1939-mislabel',
    precision: 'exact-date',
    year: 1939,
    category: 'births',
    title: 'Mislabeled exact-date other year must stay hidden',
  })
  const death1960 = item({
    id: 'death-1960',
    precision: 'anniversary',
    year: 1960,
    category: 'deaths',
    title: 'Other-year death',
  })
  const holidayNoYear = item({
    id: 'holiday',
    precision: 'anniversary',
    category: 'holidays',
    title: 'Holiday without year',
  })
  const anniversary1969 = item({
    id: 'ann',
    precision: 'anniversary',
    year: 1969,
    title: 'Other-year anniversary',
  })
  const year1980 = item({
    id: 'year',
    precision: 'year',
    year: 1980,
    category: 'press',
    title: 'Year context 1980',
  })
  const month1980 = item({
    id: 'month',
    precision: 'month',
    year: 1980,
    category: 'events',
    title: 'Same-month 1980 context',
  })
  const birth1980 = item({
    id: 'birth-1980',
    precision: 'exact-date',
    year: 1980,
    category: 'births',
    title: 'Same-year birth',
  })

  it('default view keeps same-year exact and context items', () => {
    expect(isDefaultDayItem(exact1980, 1980)).toBe(true)
    expect(isDefaultDayItem(birth1980, 1980)).toBe(true)
    expect(isDefaultDayItem(year1980, 1980)).toBe(true)
    expect(isDefaultDayItem(month1980, 1980)).toBe(true)
    expect(isDefaultDayItem(birth1939, 1980)).toBe(false)
    expect(isDefaultDayItem(birth1939Mislabel, 1980)).toBe(false)
    expect(isDefaultDayItem(death1960, 1980)).toBe(false)
    expect(isDefaultDayItem(holidayNoYear, 1980)).toBe(false)
    expect(isDefaultDayItem(anniversary1969, 1980)).toBe(false)
  })

  it('hides other-year items in every section when opt-in is off', () => {
    const all = [
      exact1980,
      birth1980,
      birth1939,
      birth1939Mislabel,
      death1960,
      holidayNoYear,
      anniversary1969,
      year1980,
      month1980,
    ]
    const visible = filterHistoryItems(all, {
      selectedYear: 1980,
      includeOtherYears: false,
    })
    expect(visible.map((i) => i.id).sort()).toEqual(['birth-1980', 'exact', 'month', 'year'])
    expect(assertExactYearOnly(visible, 1980)).toBe(true)
    expect(visible.every((i) => i.year === 1980)).toBe(true)
    expect(visible.some((i) => i.category === 'births' && i.year !== 1980)).toBe(false)
  })

  it('includes anniversaries and other years when opted in', () => {
    const all = [exact1980, birth1939, year1980]
    expect(
      filterHistoryItems(all, { selectedYear: 1980, includeOtherYears: true }).map((i) => i.id),
    ).toEqual(['exact', 'birth-1939', 'year'])
  })

  it('detects exact-date items for the selected year', () => {
    expect(hasExactDateItems([birth1939Mislabel, year1980], 1980)).toBe(false)
    expect(hasExactDateItems([exact1980, birth1939], 1980)).toBe(true)
  })

  it('partitions exact-day facts from same-year context', () => {
    const { exact, context } = partitionExactAndContext([exact1980, year1980, month1980, birth1980])
    expect(exact.map((i) => i.id).sort()).toEqual(['birth-1980', 'exact'])
    expect(context.map((i) => i.id).sort()).toEqual(['month', 'year'])
  })
})
