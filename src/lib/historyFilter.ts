import type { DatePrecision, HistoryItem } from '../types/history'

const CONTEXT_PRECISIONS: DatePrecision[] = ['week', 'month', 'year']

export type SelectedDay = {
  year: number
  month: number
  day: number
}

export function selectedDayFromDate(date: Date): SelectedDay {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  }
}

/** Exact selected day, month, and year. Other years never qualify. */
export function isExactSelectedDay(item: HistoryItem, selected: SelectedDay): boolean {
  if (item.year !== selected.year) return false
  if (item.precision !== 'exact-date') return false
  if (item.month != null && item.month !== selected.month) return false
  if (item.day != null && item.day !== selected.day) return false
  return true
}

export function isSameYearContext(item: HistoryItem, selectedYear: number): boolean {
  return item.year === selectedYear && CONTEXT_PRECISIONS.includes(item.precision)
}

export function isOtherYearAnniversaryBirth(item: HistoryItem, selected: SelectedDay): boolean {
  return (
    item.category === 'births' &&
    item.year != null &&
    item.year !== selected.year &&
    (item.month == null || item.month === selected.month) &&
    (item.day == null || item.day === selected.day)
  )
}

/**
 * Default edition: same selected calendar year only.
 * Exact-date facts and labeled same-year week/month/year context are kept.
 * Other-year anniversaries stay hidden unless a caller asks for them separately.
 */
export function isDefaultDayItem(item: HistoryItem, selectedYear: number): boolean {
  return item.year === selectedYear
}

export function filterHistoryItems(
  items: HistoryItem[],
  options: { selectedYear: number; includeOtherYears: boolean },
): HistoryItem[] {
  if (options.includeOtherYears) return items
  return items.filter((item) => isDefaultDayItem(item, options.selectedYear))
}

export function filterExactDateItems(items: HistoryItem[], selected: SelectedDay): HistoryItem[] {
  return items.filter((item) => isExactSelectedDay(item, selected))
}

export function hasExactDateItems(items: HistoryItem[], selectedYear?: number): boolean {
  return items.some(
    (item) =>
      item.precision === 'exact-date' &&
      (selectedYear === undefined || item.year === selectedYear),
  )
}

export function partitionExactAndContext(items: HistoryItem[]): {
  exact: HistoryItem[]
  context: HistoryItem[]
} {
  const exact: HistoryItem[] = []
  const context: HistoryItem[] = []
  for (const item of items) {
    if (item.precision === 'exact-date' || item.precision === 'anniversary') {
      exact.push(item)
    } else if (CONTEXT_PRECISIONS.includes(item.precision)) {
      context.push(item)
    } else {
      exact.push(item)
    }
  }
  return { exact, context }
}

/** Defensive: every default-visible item must match the selected year. */
export function assertExactYearOnly(
  items: HistoryItem[],
  selectedYear: number,
): boolean {
  return items.every((item) => item.year === selectedYear)
}

/** Main story items must match day, month, and year. */
export function assertExactDayOnly(items: HistoryItem[], selected: SelectedDay): boolean {
  return items.every((item) => isExactSelectedDay(item, selected))
}
