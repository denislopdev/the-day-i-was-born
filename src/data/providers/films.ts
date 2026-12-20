import { cacheGet, cacheSet } from '../../lib/cache'
import { monthDayPath, toIsoDate } from '../../lib/dates'
import { fetchWithTimeout } from '../../lib/fetch'

export type FilmHit = {
  title: string
  country?: string
  sourceUrl: string
  releaseDate: string
}

type SparqlBinding = {
  item?: { value?: string }
  itemLabel?: { value?: string }
  article?: { value?: string }
  countryLabel?: { value?: string }
}

/**
 * Films with a Wikidata publication date on the selected day.
 * Omitted entirely when the query fails or returns nothing.
 */
export async function fetchFilmsForDate(date: Date): Promise<FilmHit[]> {
  const iso = toIsoDate(date)
  const cacheKey = `films:${iso}`
  const cached = cacheGet<FilmHit[]>(cacheKey)
  if (cached) return cached

  const { mm, dd } = monthDayPath(date)
  const year = date.getFullYear()
  const start = `${year}-${mm}-${dd}T00:00:00Z`
  const next = new Date(Date.UTC(year, date.getMonth(), date.getDate() + 1))
  const end = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}-${String(next.getUTCDate()).padStart(2, '0')}T00:00:00Z`

  const query = `
SELECT DISTINCT ?item ?itemLabel ?article ?countryLabel WHERE {
  ?item wdt:P31/wdt:P279* wd:Q11424 .
  ?item wdt:P577 ?date .
  FILTER(?date >= "${start}"^^xsd:dateTime && ?date < "${end}"^^xsd:dateTime)
  OPTIONAL { ?article schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> . }
  OPTIONAL { ?item wdt:P495 ?country }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT 12`.trim()

  const url = `https://query.wikidata.org/sparql?query=${encodeURIComponent(query)}&format=json`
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
    if (!res.ok) return []
    const data = (await res.json()) as { results?: { bindings?: SparqlBinding[] } }
    const films: FilmHit[] = []
    const seen = new Set<string>()
    for (const row of data.results?.bindings ?? []) {
      const title = row.itemLabel?.value?.trim()
      if (!title || /^Q\d+$/i.test(title)) continue
      const key = title.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      films.push({
        title,
        country: row.countryLabel?.value,
        sourceUrl: row.article?.value ?? row.item?.value ?? 'https://www.wikidata.org/',
        releaseDate: iso,
      })
    }
    cacheSet(cacheKey, films)
    return films
  } catch {
    return []
  }
}
