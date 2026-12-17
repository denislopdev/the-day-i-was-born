import { t } from '../../i18n'
import type { HistoryItem } from '../../types/history'
import { PrecisionBadge } from './PrecisionBadge'

type Props = {
  item: HistoryItem
  favorited: boolean
  onToggleFavorite: (item: HistoryItem) => void
}

export function EventItem({ item, favorited, onToggleFavorite }: Props) {
  const m = t()
  return (
    <article className="event-item">
      <div className="event-item__meta">
        {item.year != null ? <span className="event-item__year">{item.year}</span> : null}
        <PrecisionBadge precision={item.precision} />
      </div>
      <h3 className="event-item__title">{item.title}</h3>
      {item.summary ? <p className="event-item__summary">{item.summary}</p> : null}
      {item.media?.thumbUrl || item.media?.url ? (
        <figure className="event-item__media">
          <img
            src={item.media.thumbUrl || item.media.url}
            alt={item.media.caption || item.title}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <figcaption>
            {[item.media.credit, item.media.license?.name].filter(Boolean).join(' · ')}
            {item.media.sourcePageUrl ? (
              <>
                {' · '}
                <a href={item.media.sourcePageUrl} target="_blank" rel="noopener noreferrer">
                  Source
                </a>
              </>
            ) : null}
          </figcaption>
        </figure>
      ) : null}
      <div className="event-item__actions">
        {item.sourceUrl ? (
          <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
            {item.source}
          </a>
        ) : (
          <span className="muted">{item.source}</span>
        )}
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => onToggleFavorite(item)}
          aria-pressed={favorited}
        >
          {favorited ? m.favorites.saved : m.favorites.save}
        </button>
      </div>
    </article>
  )
}
