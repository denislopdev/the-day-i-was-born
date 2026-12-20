import { cacheGet, cacheSet } from '../../lib/cache'
import { toIsoDate } from '../../lib/dates'
import { fetchWithTimeout } from '../../lib/fetch'

export type HistoricalWeather = {
  date: string
  latitude: number
  longitude: number
  tempMaxC: number
  tempMinC: number
  precipitationMm: number
  weatherCode: number
  conditions: string
  sourceName: string
  sourceUrl: string
  reconstructed: true
}

type ArchiveResponse = {
  daily?: {
    time?: string[]
    temperature_2m_max?: Array<number | null>
    temperature_2m_min?: Array<number | null>
    precipitation_sum?: Array<number | null>
    weather_code?: Array<number | null>
  }
}

const WMO: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Rain showers',
  82: 'Violent rain showers',
  85: 'Snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with heavy hail',
}

export function conditionsFromCode(code: number): string {
  return WMO[code] ?? 'Recorded conditions'
}

/**
 * Open-Meteo historical archive — free, no key, CORS *.
 * Reanalysis / reconstructed daily values, labeled as such.
 */
export async function fetchHistoricalWeather(
  date: Date,
  lat: number,
  lng: number,
): Promise<HistoricalWeather | null> {
  const iso = toIsoDate(date)
  const cacheKey = `weather:${iso}:${lat.toFixed(3)}:${lng.toFixed(3)}`
  const cached = cacheGet<HistoricalWeather>(cacheKey)
  if (cached) return cached

  const url = new URL('https://archive-api.open-meteo.com/v1/archive')
  url.searchParams.set('latitude', String(lat))
  url.searchParams.set('longitude', String(lng))
  url.searchParams.set('start_date', iso)
  url.searchParams.set('end_date', iso)
  url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code')
  url.searchParams.set('timezone', 'auto')

  try {
    const res = await fetchWithTimeout(url.toString(), { headers: { Accept: 'application/json' } }, 10_000)
    if (!res.ok) return null
    const data = (await res.json()) as ArchiveResponse
    const max = data.daily?.temperature_2m_max?.[0]
    const min = data.daily?.temperature_2m_min?.[0]
    const precip = data.daily?.precipitation_sum?.[0]
    const code = data.daily?.weather_code?.[0]
    if (max == null || min == null || precip == null || code == null) return null
    const weather: HistoricalWeather = {
      date: iso,
      latitude: lat,
      longitude: lng,
      tempMaxC: max,
      tempMinC: min,
      precipitationMm: precip,
      weatherCode: code,
      conditions: conditionsFromCode(code),
      sourceName: 'Open-Meteo Historical Weather',
      sourceUrl: 'https://open-meteo.com/',
      reconstructed: true,
    }
    cacheSet(cacheKey, weather)
    return weather
  } catch {
    return null
  }
}
