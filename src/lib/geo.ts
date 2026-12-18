/** Earth radius in kilometres (mean). */
export const EARTH_RADIUS_KM = 6371

export type LatLng = { lat: number; lng: number }

const DEG = Math.PI / 180

/** Great-circle distance in kilometres. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const φ1 = a.lat * DEG
  const φ2 = b.lat * DEG
  const Δφ = (b.lat - a.lat) * DEG
  const Δλ = (b.lng - a.lng) * DEG
  const s =
    Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(s)))
}

export function formatDistanceKm(km: number): string {
  if (!Number.isFinite(km)) return '—'
  if (km < 10) return `${km.toFixed(1)} km`
  if (km < 1000) return `${Math.round(km)} km`
  return `${(km / 1000).toFixed(1)} thousand km`
}

export function isValidLatLng(p: Partial<LatLng> | null | undefined): p is LatLng {
  return (
    !!p &&
    typeof p.lat === 'number' &&
    typeof p.lng === 'number' &&
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lng) &&
    p.lat >= -90 &&
    p.lat <= 90 &&
    p.lng >= -180 &&
    p.lng <= 180
  )
}
