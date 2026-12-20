import { lookupCityExact } from './cities'
import { lookupCityCoords } from './cityCoords'
import type { LatLng } from './geo'
import { isValidLatLng } from './geo'

const CACHE_KEY = 'tdiwb:geocode-v1'
const USER_AGENT = 'TheDayIWasBorn/1.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)'

type CacheEntry = {
  query: string
  result: GeocodeResult | null
  at: number
}

export type GeocodeResult = LatLng & {
  label: string
  city?: string
  region?: string
  country?: string
  precision: 'exact' | 'approx'
}

type CacheStore = Record<string, CacheEntry>

function readCache(): CacheStore {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as CacheStore
  } catch {
    return {}
  }
}

function writeCache(store: CacheStore) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(store))
  } catch {
    // quota — ignore
  }
}

function normalizeQuery(q: string): string {
  return q.trim().toLowerCase().replace(/\s+/g, ' ')
}

type NominatimHit = {
  lat?: string
  lon?: string
  display_name?: string
  class?: string
  type?: string
  importance?: number
}

/**
 * Geocode a free-text place via OpenStreetMap Nominatim.
 * Results are cached locally. Returns null when unknown — never invents coords.
 */
export async function geocodePlace(query: string): Promise<GeocodeResult | null> {
  const q = query.trim()
  if (q.length < 2) return null
  const key = normalizeQuery(q)
  const store = readCache()
  const hit = store[key]
  if (hit && Date.now() - hit.at < 1000 * 60 * 60 * 24 * 30) {
    return hit.result
  }

  const gazetteer = await lookupCityExact(q)
  if (gazetteer) {
    const result: GeocodeResult = {
      lat: gazetteer.lat,
      lng: gazetteer.lng,
      label: gazetteer.label,
      city: gazetteer.city,
      region: gazetteer.region,
      country: gazetteer.country,
      precision: 'exact',
    }
    store[key] = { query: q, result, at: Date.now() }
    writeCache(store)
    return result
  }

  const local = lookupCityCoords(q)
  if (local) {
    const result: GeocodeResult = {
      lat: local.lat,
      lng: local.lng,
      label: local.label,
      precision: 'exact',
    }
    store[key] = { query: q, result, at: Date.now() }
    writeCache(store)
    return result
  }

  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.searchParams.set('q', q)
  url.searchParams.set('format', 'json')
  url.searchParams.set('limit', '1')

  try {
    const res = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json',
        'Accept-Language': 'en',
        // Browser fetch cannot set User-Agent; Nominatim still accepts Referer.
      },
    })
    if (!res.ok) {
      store[key] = { query: q, result: null, at: Date.now() }
      writeCache(store)
      return null
    }
    const data = (await res.json()) as NominatimHit[]
    const first = data[0]
    const lat = first?.lat != null ? Number(first.lat) : NaN
    const lng = first?.lon != null ? Number(first.lon) : NaN
    if (!isValidLatLng({ lat, lng })) {
      store[key] = { query: q, result: null, at: Date.now() }
      writeCache(store)
      return null
    }
    const result: GeocodeResult = {
      lat,
      lng,
      label: first.display_name ?? q,
      precision:
        first.class === 'place' || first.type === 'city' || first.type === 'country'
          ? 'exact'
          : 'approx',
    }
    store[key] = { query: q, result, at: Date.now() }
    writeCache(store)
    void USER_AGENT
    return result
  } catch {
    return null
  }
}
