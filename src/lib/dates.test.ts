import { describe, expect, it } from 'vitest'
import {
  daysUntilNextBirthday,
  formatDisplayDate,
  isFutureDate,
  monthDayPath,
  parseBirthDate,
  toIsoDate,
  validateDateParts,
} from './dates'

describe('parseBirthDate', () => {
  it('accepts valid ISO dates', () => {
    const d = parseBirthDate('1990-07-04')
    expect(d).not.toBeNull()
    expect(toIsoDate(d!)).toBe('1990-07-04')
  })

  it('rejects invalid calendar dates', () => {
    expect(parseBirthDate('2020-02-30')).toBeNull()
    expect(parseBirthDate('not-a-date')).toBeNull()
    expect(parseBirthDate('1981-02-29')).toBeNull()
  })
})

describe('validateDateParts', () => {
  it('accepts a leap day in 2000', () => {
    expect(validateDateParts('29', '2', '2000').iso).toBe('2000-02-29')
  })

  it('rejects a future date', () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 2)
    const result = validateDateParts(
      String(tomorrow.getDate()),
      String(tomorrow.getMonth() + 1),
      String(tomorrow.getFullYear()),
    )
    expect(result.error).toMatch(/future/i)
  })
})

describe('monthDayPath', () => {
  it('zero-pads month and day', () => {
    expect(monthDayPath(new Date(2000, 0, 5))).toEqual({ mm: '01', dd: '05' })
  })
})

describe('future and birthday helpers', () => {
  it('detects future dates', () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 2)
    expect(isFutureDate(tomorrow)).toBe(true)
    expect(isFutureDate(new Date(1999, 0, 1))).toBe(false)
  })

  it('computes days until next birthday', () => {
    const birth = new Date(2000, 0, 1)
    const from = new Date(2024, 0, 1)
    expect(daysUntilNextBirthday(birth, from)).toBe(0)
  })

  it('formats display dates', () => {
    expect(formatDisplayDate('2000-01-01')).toMatch(/2000/)
  })
})
