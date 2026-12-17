import { describe, expect, it } from 'vitest'
import { generationForYear } from './generations'

describe('generationForYear', () => {
  it('maps known cohorts', () => {
    expect(generationForYear(1955)?.id).toBe('boomer')
    expect(generationForYear(1990)?.id).toBe('millennial')
    expect(generationForYear(2005)?.id).toBe('genz')
  })

  it('returns null outside bands', () => {
    expect(generationForYear(1800)).toBeNull()
  })
})
