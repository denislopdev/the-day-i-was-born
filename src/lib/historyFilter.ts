import type { DatePrecision, HistoryItem } from '../types/history'

const CONTEXT_PRECISIONS: DatePrecision[] = ['week', 'month', 'year']

/**
 * Default edition: same selected calendar year only.
 * Exact-date facts and labeled same-year week/month/year context are kept.
 * Other-year anniversaries (and items without a matching year) stay hidden
 * until the visitor opts in.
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
