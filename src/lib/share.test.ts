import { describe, expect, it } from 'vitest'
import { buildShareText } from './share'

describe('buildShareText', () => {
  it('omits full date by default privacy settings', () => {
    const text = buildShareText({
      brand: 'The Day I Was Born',
      slogan: 'The world on the day you arrived.',
      displayDate: 'July 4, 1990',
      birthYear: 1990,
      includeFullDate: false,
      includeYearOnly: true,
    })
    expect(text).toContain('Class of 1990')
    expect(text).not.toContain('July 4')
  })

  it('includes full date when opted in', () => {
    const text = buildShareText({
      brand: 'The Day I Was Born',
      slogan: 'x',
      displayDate: 'July 4, 1990',
      birthYear: 1990,
      includeFullDate: true,
      includeYearOnly: false,
    })
    expect(text).toContain('Born July 4, 1990')
  })
})
