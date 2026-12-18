import { monthDayPath } from '../../lib/dates'
import { fetchWithTimeout } from '../../lib/fetch'
import type { HistoryItem } from '../../types/history'
import type { HistoryProvider, ProviderResult } from './types'

type SparqlBinding = {
  item?: { value?: string }
  itemLabel?: { value?: string }
  article?: { value?: string }
  description?: { value?: string }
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
  // Skip bare calendar-day stubs like "April 9, 1980"
  const bare = new RegExp(`^${month}\\s+${Number(dd)},\\s*${date.getFullYear()}$`, 'i')
  if (bare.test(label.trim())) return false
  if (label.trim() === `${date.getFullYear()}-${mm}-${dd}`) return false
  return label.length >= 8
}

/**
 * Wikidata SPARQL (CORS-enabled): entities with point-in-time (P585)
 * on the queried calendar day. Labeled exact-date; never fabricated.
 */
export const wikidataProvider: HistoryProvider = {
  id: 'wikidata',
  async fetchForDate(date: Date): Promise<ProviderResult> {
    const { start, end } = isoDayBounds(date)
    const { mm, dd } = monthDayPath(date)
    const year = date.getFullYear()
    const query = `
SELECT ?item ?itemLabel ?article ?description WHERE {
  ?item wdt:P585 ?date .
  FILTER(?date >= "${start}"^^xsd:dateTime && ?date < "${end}"^^xsd:dateTime)
  OPTIONAL { ?article schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> . }
  OPTIONAL { ?item schema:description ?description . FILTER(LANG(?description) = "en") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT 30`.trim()

    const url =
      `https://query.wikidata.org/sparql?query=${encodeURIComponent(query)}` +
      `&format=json`

    try {
      const res = await fetchWithTimeout(
        url,
        {
          headers: {
            Accept: 'application/sparql-results+json',
            // Wikimedia asks for Api-User-Agent; browsers also send a normal User-Agent.
            'Api-User-Agent':
              'TheDayIWasBorn/1.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)',
            'User-Agent':
              'TheDayIWasBorn/1.0 (https://denislopdev.github.io/the-day-i-was-born/; educational)',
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
