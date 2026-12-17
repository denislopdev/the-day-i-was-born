import { describe, expect, it } from 'vitest'
import { labelForPrecision, sortByPrecisionThenYear } from './precision'

describe('precision helpers', () => {
  it('labels known precisions', () => {
    expect(labelForPrecision('anniversary')).toBe('Anniversary')
    expect(labelForPrecision('year')).toBe('Year context')
  })

  it('sorts exact before year and newer years first within tier', () => {
    const sorted = sortByPrecisionThenYear([
      { precision: 'year' as const, year: 2000 },
      { precision: 'exact-date' as const, year: 1990 },
      { precision: 'anniversary' as const, year: 1980 },
      { precision: 'anniversary' as const, year: 1999 },
    ])
    expect(sorted.map((s) => s.precision)).toEqual([
      'exact-date',
      'anniversary',
      'anniversary',
      'year',
    ])
    expect(sorted[1].year).toBe(1999)
  })
})
