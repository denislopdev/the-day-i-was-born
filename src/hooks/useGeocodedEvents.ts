import { useEffect, useMemo, useState } from 'react'
import { geocodePlace } from '../lib/geocode'
import { isValidLatLng } from '../lib/geo'
import { guessPlaceQuery } from '../lib/placeGuess'
import type { HistoryItem, HistoryPlace } from '../types/history'

const MAX_GEOCODE = 24

export type LocatedItem = HistoryItem & {
  place: HistoryPlace
}

/**
 * Attach honest place metadata to history items (geocode when a place hint exists).
 * Items without a resolvable place get `status: 'unknown'` — never fake coordinates.
 */
export function useGeocodedEvents(items: HistoryItem[]) {
  const [located, setLocated] = useState<LocatedItem[]>([])
  const [pending, setPending] = useState(false)

  const signature = useMemo(
    () => items.map((i) => i.id).join('|'),
    [items],
  )

  useEffect(() => {
    let cancelled = false

    async function run() {
      setPending(true)
      const out: LocatedItem[] = []
      let geocoded = 0

      for (const item of items) {
        if (cancelled) return
        if (item.place?.status === 'located' && isValidLatLng(item.place)) {
          out.push({ ...item, place: item.place })
          continue
        }

        const hint = item.place?.query || guessPlaceQuery(`${item.title} ${item.summary ?? ''}`)
        if (!hint || geocoded >= MAX_GEOCODE) {
          out.push({
            ...item,
            place: { query: hint ?? undefined, status: 'unknown' },
          })
          continue
        }

        geocoded += 1
        const result = await geocodePlace(hint)
        if (cancelled) return
        if (result && isValidLatLng(result)) {
          // Demonym/country centroids are always approximate for map honesty.
          const demonymApprox = /^(United States|Canada|France|Germany|Italy|Spain|Australia|Brazil|Argentina|India|Poland|Netherlands|Ireland|United Kingdom)$/i.test(
            result.label.split(',')[0] ?? '',
          )
          out.push({
            ...item,
            place: {
              query: hint,
              label: result.label,
              lat: result.lat,
              lng: result.lng,
              status:
                demonymApprox || result.precision === 'approx' ? 'approx' : 'located',
            },
          })
        } else {
          out.push({
            ...item,
            place: { query: hint, status: 'unknown' },
          })
        }
      }

      if (!cancelled) {
        setLocated(out)
        setPending(false)
      }
    }

    if (!items.length) {
      setLocated([])
      setPending(false)
      return
    }

    void run()
    return () => {
      cancelled = true
    }
    // signature captures item identity; items used inside
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])

  const onMap = useMemo(
    () =>
      located.filter(
        (i) =>
          (i.place.status === 'located' || i.place.status === 'approx') &&
          isValidLatLng(i.place),
      ),
    [located],
  )

  const unknown = useMemo(
    () => located.filter((i) => i.place.status === 'unknown'),
    [located],
  )

  return { located, onMap, unknown, pending }
}
