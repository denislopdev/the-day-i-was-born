import { describe, expect, it } from 'vitest'
import { moonPhaseForDate } from './moon'

describe('moonPhaseForDate', () => {
  it('returns a named phase and bounded illumination', () => {
    const phase = moonPhaseForDate(new Date(1969, 6, 20))
    expect(phase.name.length).toBeGreaterThan(3)
    expect(phase.illumination).toBeGreaterThanOrEqual(0)
    expect(phase.illumination).toBeLessThanOrEqual(1)
  })
})
