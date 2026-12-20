import { monthDayPath } from '../../lib/dates'
import { fetchWithTimeout } from '../../lib/fetch'
import type { HistoryItem } from '../../types/history'
import type { HistoryProvider, ProviderResult } from './types'

type SparqlBinding = {
  item?: { value?: string }
  itemLabel?: { value?: string }
  article?: { value?: string }
  description?: { value?: string }
  coord?: { value?: string }
  locationLabel?: { value?: string }
  countryLabel?: { value?: string }
  image?: { value?: string }
}

type SparqlResponse = {
  results?: { bindings?: SparqlBinding[] }
}

function isoDayBounds(date: Date): { start: string; end: string } {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const start = `${y}-${m}-${d}T00:00:00Z`
  const next = new Date(Date.UTC(y, date.getMonth(), date.getDate() + 1))
  const end = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}-${String(next.getUTCDate()).padStart(2, '0')}T00:00:00Z`
  return { start, end }
}

function isUsefulLabel(label: string, date: Date): boolean {
  if (!label || /^Q\d+$/i.test(label)) return false
  const { mm, dd } = monthDayPath(date)
  const month = date.toLocaleString('en-US', { month: 'long' })
  const bare = new RegExp(`^${month}\\s+${Number(dd)},\\s*${date.getFullYear()}$`, 'i')
  if (bare.test(label.trim())) return false
  if (label.trim() === `${date.getFullYear()}-${mm}-${dd}`) return false
  return label.length >= 8
}

/** Parse Wikidata Point(lng lat) only — never invent coordinates. */
export function parseWktPoint(value?: string): { lat: number; lng: number } | null {
  if (!value) return null
  const match = /Point\(\s*([+-]?\d+(?:\.\d+)?)\s+([+-]?\d+(?:\.\d+)?)\s*\)/i.exec(value)
  if (!match) return null
  const lng = Number(match[1])
  const lat = Number(match[2])
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null
  return { lat, lng }
}

/**
 * Wikidata SPARQL (CORS-enabled): entities with point-in-time (P585)
 * on the queried calendar day. Coordinates only from P625.
 */
export const wikidataProvider: HistoryProvider = {
  id: 'wikidata',
  async fetchForDate(date: Date): Promise<ProviderResult> {
    const { start, end } = isoDayBounds(date)
    const { mm, dd } = monthDayPath(date)
    const year = date.getFullYear()
    const query = `
SELECT ?item ?itemLabel ?article ?description ?coord ?locationLabel ?countryLabel ?image WHERE {
  ?item wdt:P585 ?date .
  FILTER(?date >= "${start}"^^xsd:dateTime && ?date < "${end}"^^xsd:dateTime)
  OPTIONAL { ?article schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> . }
  OPTIONAL { ?item schema:description ?description . FILTER(LANG(?description) = "en") }
  OPTIONAL { ?item wdt:P625 ?coord }
  OPTIONAL { ?item wdt:P276 ?location }
  OPTIONAL { ?item wdt:P17 ?country }
  OPTIONAL { ?item wdt:P18 ?image }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT 40`.trim()

    const url =
      `https://query.wikidata.org/sparql?query=${encodeURIComponent(query)}` +
      `&format=json`

    try {
      const res = await fetchWithTimeout(
        url,
        {
          headers: {
            Accept: 'application/sparql-results+json',
            'Api-User-Agent':
              'TheDayIWasBorn/2.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)',
          },
        },
        12_000,
      )
      if (!res.ok) {
        return { provider: 'wikidata', items: [], error: `HTTP ${res.status}` }
      }
      const data = (await res.json()) as SparqlResponse
      const bindings = data.results?.bindings ?? []
      const seen = new Set<string>()
      const items: HistoryItem[] = []
      for (const row of bindings) {
        const label = row.itemLabel?.value?.trim()
        if (!label || !isUsefulLabel(label, date)) continue
        const key = label.toLowerCase()
        if (seen.has(key)) continue
        seen.add(key)
        const entityUrl = row.item?.value
        const article = row.article?.value
        const point = parseWktPoint(row.coord?.value)
        const image = row.image?.value
        items.push({
          id: `wikidata:${entityUrl ?? label}:${year}-${mm}-${dd}`,
          title: label,
          summary: row.description?.value,
          year,
          month: Number(mm),
          day: Number(dd),
          precision: 'exact-date',
          category: 'events',
          source: 'Wikidata',
          sourceUrl: article ?? entityUrl,
          media: image
            ? {
                url: image,
                thumbUrl: image,
                credit: 'Wikimedia Commons',
                license: { name: 'See Commons file page', url: image },
                sourcePageUrl: image,
              }
            : undefined,
          place: point
            ? {
                label: row.locationLabel?.value ?? row.countryLabel?.value,
                city: row.locationLabel?.value,
                country: row.countryLabel?.value,
                lat: point.lat,
                lng: point.lng,
                status: 'located',
              }
            : row.locationLabel?.value || row.countryLabel?.value
              ? {
                  label: row.locationLabel?.value ?? row.countryLabel?.value,
                  city: row.locationLabel?.value,
                  country: row.countryLabel?.value,
                  status: 'unknown',
                }
              : undefined,
        })
      }
      return { provider: 'wikidata', items }
    } catch (err) {
      return {
        provider: 'wikidata',
        items: [],
        error: err instanceof Error ? err.message : 'Network error',
      }
    }
  },
}
