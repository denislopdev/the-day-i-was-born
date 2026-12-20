import { useCallback, useState } from 'react'
import { geocodePlace, type GeocodeResult } from '../lib/geocode'
import { isValidLatLng, type LatLng } from '../lib/geo'

const KEY = 'tdiwb:birth-place'

export type BirthPlace = {
  query: string
  label: string
  city?: string
  region?: string
  country?: string
  lat: number
  lng: number
  precision: 'exact' | 'approx' | 'picked'
}

function readStored(): BirthPlace | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as BirthPlace
    if (!parsed?.query || !isValidLatLng(parsed)) return null
    return parsed
  } catch {
    return null
  }
}

function persist(place: BirthPlace | null) {
  try {
    if (!place) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, JSON.stringify(place))
  } catch {
    // ignore
  }
}

export function useBirthPlace() {
  const [place, setPlaceState] = useState<BirthPlace | null>(() => readStored())
  const [query, setQuery] = useState(() => readStored()?.query ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const setPlace = useCallback((next: BirthPlace | null) => {
    setPlaceState(next)
    persist(next)
    if (next) setQuery(next.query)
    setError(null)
  }, [])

  const resolveQuery = useCallback(async (raw: string) => {
    const q = raw.trim()
    setQuery(q)
    if (q.length < 2) {
      setError('Enter a city or country.')
      return null
    }
    setLoading(true)
    setError(null)
    try {
      const result: GeocodeResult | null = await geocodePlace(q)
      if (!result) {
        setError('Place not found. Try another spelling, or pick on the map.')
        return null
      }
      const next: BirthPlace = {
        query: q,
        label: result.label,
        city: result.city,
        region: result.region,
        country: result.country,
        lat: result.lat,
        lng: result.lng,
        precision: result.precision,
      }
      setPlace(next)
      return next
    } finally {
      setLoading(false)
    }
  }, [setPlace])

  const pickOnMap = useCallback(
    (ll: LatLng) => {
      if (!isValidLatLng(ll)) return
      const next: BirthPlace = {
        query: query || `${ll.lat.toFixed(2)}, ${ll.lng.toFixed(2)}`,
        label: `${ll.lat.toFixed(2)}°, ${ll.lng.toFixed(2)}°`,
        lat: ll.lat,
        lng: ll.lng,
        precision: 'picked',
      }
      setPlace(next)
    },
    [query, setPlace],
  )

  const clear = useCallback(() => {
    setPlace(null)
    setQuery('')
    setError(null)
  }, [setPlace])

  return {
    place,
    query,
    setQuery,
    loading,
    error,
    resolveQuery,
    pickOnMap,
    clear,
    setPlace,
  }
}
