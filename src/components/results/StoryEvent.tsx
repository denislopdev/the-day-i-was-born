import type { RankedItem } from '../../lib/rank'
import { formatDistanceKm } from '../../lib/geo'
import { t } from '../../i18n'
import { SafeImage } from './SafeImage'

type Props = {
  item: RankedItem
  featured?: boolean
  favorited: boolean
  onRead: () => void
  onShare: () => void
  onSave: () => void
}

export function StoryEvent({ item, featured, favorited, onRead, onShare, onSave }: Props) {
  const m = t()
  const location = item.place?.label || item.place?.city
  return (
    <article
      className={`story-event ${featured ? 'story-event--featured' : ''}`}
      id={item.id}
      data-year={item.year ?? ''}
      data-precision={item.precision}
    >
      {item.media?.url ? (
        <SafeImage
          className="story-event__photo"
          src={item.media.thumbUrl || item.media.url}
          alt={item.media.caption || ''}
        />
      ) : null}
      <div className="story-event__body">
        {location || item.distanceKm != null ? (
          <p className="kicker">
            {[location, item.distanceKm != null ? formatDistanceKm(item.distanceKm) : null]
              .filter(Boolean)
              .join(' · ')}
          </p>
        ) : null}
        <h3>{item.title}</h3>
        {item.summary && item.summary !== item.title ? <p>{item.summary}</p> : null}
        {item.media?.credit ? (
          <p className="credit">
            {item.media.credit}
            {item.media.license?.name ? ` · ${item.media.license.name}` : ''}
            {item.year ? ` · ${item.year}` : ''}
          </p>
        ) : null}
        <p className="story-event__actions">
          <button type="button" className="text-link" onClick={onRead}>
            {m.readMore}
          </button>
          {item.sourceUrl ? (
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
              {m.source}
            </a>
          ) : null}
          <button type="button" className="text-link" onClick={onShare}>
            {m.share}
          </button>
          <button type="button" className="text-link" onClick={onSave}>
            {favorited ? m.saved : m.save}
          </button>
        </p>
      </div>
    </article>
  )
}
