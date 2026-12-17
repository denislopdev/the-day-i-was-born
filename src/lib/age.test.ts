import { describe, expect, it } from 'vitest'
import { computeAge } from './age'

describe('computeAge', () => {
  it('breaks down years months days', () => {
    const birth = new Date(2000, 0, 15)
    const today = new Date(2024, 2, 20)
    const age = computeAge(birth, today)
    expect(age.years).toBe(24)
    expect(age.months).toBe(2)
    expect(age.days).toBe(5)
    expect(age.totalDays).toBeGreaterThan(8000)
  })

  it('handles birthday today', () => {
    const today = new Date(2024, 5, 10)
    const birth = new Date(1990, 5, 10)
    const age = computeAge(birth, today)
    expect(age.years).toBe(34)
    expect(age.months).toBe(0)
    expect(age.days).toBe(0)
    expect(age.daysUntilNextBirthday).toBe(0)
  })
})
