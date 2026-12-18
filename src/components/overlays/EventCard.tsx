import { formatDistanceKm, haversineKm, type LatLng } from '../../lib/geo'
import type { LocatedItem } from '../../hooks/useGeocodedEvents'
import { t } from '../../i18n'
import { PrecisionBadge } from '../newspaper/PrecisionBadge'

type Props = {
  item: LocatedItem
  birthPlace: LatLng | null
  favorited: boolean
  onToggleFavorite: () => void
  onClose: () => void
}

export function EventCard({ item, birthPlace, favorited, onToggleFavorite, onClose }: Props) {
  const m = t()
  const located =
    item.place.status !== 'unknown' && item.place.lat != null && item.place.lng != null
  const dist =
    birthPlace && located
      ? formatDistanceKm(
          haversineKm(birthPlace, { lat: item.place.lat!, lng: item.place.lng! }),
        )
      : null

  return (
    <aside className="event-card" role="dialog" aria-label={item.title}>
      <button type="button" className="event-card__close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <div className="event-card__meta">
        {item.year != null ? <span className="event-card__year">{item.year}</span> : null}
        <PrecisionBadge precision={item.precision} />
      </div>
      <h2 className="event-card__title">{item.title}</h2>
      {item.summary ? <p className="event-card__summary">{item.summary}</p> : null}

      <dl className="event-card__facts">
        <div>
          <dt>Place</dt>
          <dd>
            {located ? (
              <>
                {item.place.label ?? item.place.query ?? 'Located'}
                {item.place.status === 'approx' ? ' (approx.)' : ''}
              </>
            ) : (
              <span className="muted">Location unknown</span>
            )}
          </dd>
        </div>
        {dist ? (
          <div>
            <dt>Distance from birth place</dt>
            <dd>{dist}</dd>
          </div>
        ) : null}
        <div>
          <dt>Source</dt>
          <dd>
            {item.sourceUrl ? (
              <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                {item.source}
              </a>
            ) : (
              item.source
            )}
          </dd>
        </div>
      </dl>

      {item.media?.thumbUrl || item.media?.url ? (
        <figure className="event-card__media">
          <img
            src={item.media.thumbUrl || item.media.url}
            alt={item.media.caption || item.title}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <figcaption>
            {[item.media.credit, item.media.license?.name].filter(Boolean).join(' · ')}
          </figcaption>
        </figure>
      ) : null}

      <button
        type="button"
        className="btn btn--ghost"
        onClick={onToggleFavorite}
        aria-pressed={favorited}
      >
        {favorited ? m.favorites.saved : m.favorites.save}
      </button>
    </aside>
  )
}
