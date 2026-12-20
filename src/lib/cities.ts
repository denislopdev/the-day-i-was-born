import { siteConfig } from '../config/site'
import { fetchWithTimeout } from './fetch'

export type CityRecord = {
  n: string
  a?: string
  c: string
  r: string
  lat: number
  lng: number
  p: number
}

export type CityHit = {
  city: string
  region: string
  country: string
  lat: number
  lng: number
  label: string
}

type CityPack = {
  source: string
  cities: CityRecord[]
}

let packPromise: Promise<CityRecord[]> | null = null

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim()
}

export function cityLabel(city: Pick<CityHit, 'city' | 'region' | 'country'>): string {
  return [city.city, city.region, city.country].filter(Boolean).join(', ')
}

export async function loadCities(): Promise<CityRecord[]> {
  if (!packPromise) {
    packPromise = (async () => {
      try {
        const res = await fetchWithTimeout(`${siteConfig.basePath}data/cities.json`, {}, 12_000)
        if (!res.ok) return []
        const data = (await res.json()) as CityPack
        return Array.isArray(data.cities) ? data.cities : []
      } catch {
        return []
      }
    })()
  }
  return packPromise
}

export function resetCityCache(): void {
  packPromise = null
}

function toHit(row: CityRecord): CityHit {
  return {
    city: row.n,
    region: row.r,
    country: row.c,
    lat: row.lat,
    lng: row.lng,
    label: cityLabel({ city: row.n, region: row.r, country: row.c }),
  }
}

/** Local autocomplete over GeoNames cities15000. No live Nominatim. */
export async function searchCities(query: string, limit = 8): Promise<CityHit[]> {
  const q = fold(query)
  if (q.length < 2) return []
  const cities = await loadCities()
  const starts: CityRecord[] = []
  const contains: CityRecord[] = []
  for (const row of cities) {
    const names = [row.n, row.a].filter(Boolean).map((n) => fold(n!))
    if (names.some((n) => n.startsWith(q))) starts.push(row)
    else if (names.some((n) => n.includes(q))) contains.push(row)
    if (starts.length >= limit * 4) break
  }
  const ranked = [...starts, ...contains].slice(0, limit)
  return ranked.map(toHit)
}

export async function lookupCityExact(query: string): Promise<CityHit | null> {
  const q = fold(query)
  if (!q) return null
  const cities = await loadCities()
  const parts = q.split(',').map((p) => p.trim()).filter(Boolean)
  const name = parts[0] ?? q
  const rest = parts.slice(1).join(' ')
  const matches = cities.filter((row) => {
    const names = [row.n, row.a].filter(Boolean).map((n) => fold(n!))
    return names.includes(name)
  })
  const narrowed = rest
    ? matches.filter((row) => fold(`${row.r} ${row.c}`).includes(rest) || fold(row.c) === rest)
    : matches
  const best = (narrowed.length ? narrowed : matches)[0]
  return best ? toHit(best) : null
}
