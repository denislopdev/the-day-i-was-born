import type { DatePrecision } from '../types/history'

const ORDER: DatePrecision[] = [
  'exact-date',
  'anniversary',
  'week',
  'month',
  'year',
]

export function precisionRank(p: DatePrecision): number {
  return ORDER.indexOf(p)
}

/**
 * Wikimedia "On This Day" items share month/day across years → anniversary.
 * Year-only offline context → year. Exact calendar match is reserved for
 * sources that assert a specific YYYY-MM-DD.
 */
export function labelForPrecision(p: DatePrecision): string {
  switch (p) {
    case 'exact-date':
      return 'Exact date'
    case 'anniversary':
      return 'Anniversary'
    case 'week':
      return 'Same week'
    case 'month':
      return 'Same month'
    case 'year':
      return 'Year context'
    default:
      return 'Unknown'
  }
}

export function sortByPrecisionThenYear<
  T extends { precision: DatePrecision; year?: number },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const pr = precisionRank(a.precision) - precisionRank(b.precision)
    if (pr !== 0) return pr
    const ay = a.year ?? 0
    const by = b.year ?? 0
    return by - ay
  })
}
