import type { HistoryItem } from '../types/history'

/**
 * Default edition view: only facts whose year matches the selected calendar year
 * and are labeled exact-date. Anniversary / other-year births, deaths, holidays,
 * and year-context fillers stay hidden until opted in.
 */
export function isDefaultDayItem(item: HistoryItem, selectedYear: number): boolean {
  if (item.year !== selectedYear) return false
  return item.precision === 'exact-date'
}

export function filterHistoryItems(
  items: HistoryItem[],
  options: { selectedYear: number; includeOtherYears: boolean },
): HistoryItem[] {
  if (options.includeOtherYears) return items
  return items.filter((item) => isDefaultDayItem(item, options.selectedYear))
}

export function hasExactDateItems(items: HistoryItem[], selectedYear?: number): boolean {
  return items.some(
    (item) =>
      item.precision === 'exact-date' &&
      (selectedYear === undefined || item.year === selectedYear),
  )
}

/** Defensive: every default-visible item must match the selected year. */
export function assertExactYearOnly(
  items: HistoryItem[],
  selectedYear: number,
): boolean {
  return items.every((item) => item.year === selectedYear)
}
