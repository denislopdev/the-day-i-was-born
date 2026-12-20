import { useEffect, useId, useState } from 'react'
import type { BirthPlace } from '../../hooks/useBirthPlace'
import { t } from '../../i18n'
import { searchCities, type CityHit } from '../../lib/cities'

type Props = {
  query: string
  onQuery: (value: string) => void
  onSelect: (place: BirthPlace) => void
}

export function PlaceField({ query, onQuery, onSelect }: Props) {
  const m = t()
  const listId = useId()
  const [hits, setHits] = useState<CityHit[]>([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setHits([])
      return
    }
    let cancelled = false
    const timer = window.setTimeout(() => {
      void searchCities(q).then((rows) => {
        if (!cancelled) {
          setHits(rows)
          setOpen(rows.length > 0)
        }
      })
    }, 180)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [query])

  return (
    <div className="place-field">
      <label htmlFor="birthplace">{m.placeLabel}</label>
      <input
        id="birthplace"
        value={query}
        placeholder={m.placePlaceholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        onChange={(e) => onQuery(e.target.value)}
        onFocus={() => setOpen(hits.length > 0)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
      />
      {open && hits.length ? (
        <ul id={listId} className="place-field__list" role="listbox">
          {hits.map((hit) => (
            <li key={`${hit.label}-${hit.lat}`}>
              <button
                type="button"
                role="option"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onSelect({
                    query: hit.label,
                    label: hit.label,
                    city: hit.city,
                    region: hit.region,
                    country: hit.country,
                    lat: hit.lat,
                    lng: hit.lng,
                    precision: 'exact',
                  })
                  setOpen(false)
                }}
              >
                {hit.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
