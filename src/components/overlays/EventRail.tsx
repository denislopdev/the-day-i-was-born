import { formatDistanceKm, haversineKm, type LatLng } from '../../lib/geo'
import type { LocatedItem } from '../../hooks/useGeocodedEvents'

type Props = {
  items: LocatedItem[]
  unknown: LocatedItem[]
  birthPlace: LatLng | null
  selectedId: string | null
  onSelect: (id: string) => void
  geocoding: boolean
}

export function EventRail({
  items,
  unknown,
  birthPlace,
  selectedId,
  onSelect,
  geocoding,
}: Props) {
  const sorted = [...items].sort((a, b) => {
    if (!birthPlace) return 0
    const da =
      a.place.lat != null && a.place.lng != null
        ? haversineKm(birthPlace, { lat: a.place.lat, lng: a.place.lng })
        : Number.POSITIVE_INFINITY
    const db =
      b.place.lat != null && b.place.lng != null
        ? haversineKm(birthPlace, { lat: b.place.lat, lng: b.place.lng })
        : Number.POSITIVE_INFINITY
    return da - db
  })

  return (
    <section className="event-rail" aria-label="Events on the map">
      <header className="event-rail__head">
        <h2>On the map</h2>
        <p className="muted">
          {sorted.length} located
          {unknown.length ? ` · ${unknown.length} without place` : ''}
          {geocoding ? ' · locating…' : ''}
        </p>
      </header>
      {sorted.length === 0 ? (
        <p className="event-rail__empty muted">
          No located events yet for this day. Unknown places stay off the map on purpose.
        </p>
      ) : (
        <ul className="event-rail__list">
          {sorted.map((item) => {
            const dist =
              birthPlace && item.place.lat != null && item.place.lng != null
                ? formatDistanceKm(
                    haversineKm(birthPlace, {
                      lat: item.place.lat,
                      lng: item.place.lng,
                    }),
                  )
                : null
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`event-rail__item${selectedId === item.id ? ' is-selected' : ''}`}
                  onClick={() => onSelect(item.id)}
                >
                  <span className="event-rail__title">{item.title}</span>
                  <span className="event-rail__meta muted">
                    {[item.year, dist, item.place.status === 'approx' ? 'approx.' : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {unknown.length > 0 ? (
        <div className="event-rail__unknown">
          <h3>No map location</h3>
          <ul className="event-rail__list">
            {unknown.slice(0, 12).map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`event-rail__item${selectedId === item.id ? ' is-selected' : ''}`}
                  onClick={() => onSelect(item.id)}
                >
                  <span className="event-rail__title">{item.title}</span>
                  <span className="event-rail__meta muted">
                    {[item.year, 'location unknown'].filter(Boolean).join(' · ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
