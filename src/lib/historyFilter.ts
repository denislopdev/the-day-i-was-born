import type { DatePrecision, HistoryItem } from '../types/history'

/** Precisions that are same-year context for the selected calendar date (not other-year anniversaries). */
const SAME_YEAR_CONTEXT: DatePrecision[] = ['exact-date', 'week', 'month', 'year']

/**
 * Default edition view: exact-date matches and clearly labeled same-year context.
 * Anniversary / same-month-day-other-year items stay hidden until opted in.
 */
export function isDefaultDayItem(item: HistoryItem, selectedYear: number): boolean {
  if (item.precision === 'exact-date') return true
  if (item.precision === 'anniversary') return false
  if (SAME_YEAR_CONTEXT.includes(item.precision)) {
    return item.year === selectedYear
  }
  return false
}

export function filterHistoryItems(
  items: HistoryItem[],
  options: { selectedYear: number; includeOtherYears: boolean },
): HistoryItem[] {
  if (options.includeOtherYears) return items
  return items.filter((item) => isDefaultDayItem(item, options.selectedYear))
}

export function hasExactDateItems(items: HistoryItem[]): boolean {
  return items.some((item) => item.precision === 'exact-date')
}
