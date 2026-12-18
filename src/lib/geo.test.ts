import { describe, expect, it } from 'vitest'
import { formatDistanceKm, haversineKm, isValidLatLng } from './geo'

describe('geo', () => {
  it('computes Paris–London roughly ~340 km', () => {
    const km = haversineKm(
      { lat: 48.8566, lng: 2.3522 },
      { lat: 51.5074, lng: -0.1278 },
    )
    expect(km).toBeGreaterThan(300)
    expect(km).toBeLessThan(400)
  })

  it('formats distances', () => {
    expect(formatDistanceKm(3.2)).toBe('3.2 km')
    expect(formatDistanceKm(420)).toBe('420 km')
    expect(formatDistanceKm(4200)).toBe('4.2 thousand km')
  })

  it('validates coordinates', () => {
    expect(isValidLatLng({ lat: 0, lng: 0 })).toBe(true)
    expect(isValidLatLng({ lat: 91, lng: 0 })).toBe(false)
    expect(isValidLatLng(null)).toBe(false)
  })
})
