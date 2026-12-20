import type { RankedItem } from '../../lib/rank'
import { formatDistanceKm } from '../../lib/geo'
import { isLikelyPhotograph } from '../../lib/media'
import { eventHeadline, eventLede } from '../../lib/present'
import { t } from '../../i18n'
import { SafeImage } from './SafeImage'

export type StoryLayout = 'featured' | 'photo' | 'split' | 'split-reverse' | 'text' | 'person'

type Props = {
  item: RankedItem
  layout?: StoryLayout
  favorited: boolean
  onRead: () => void
  onShare: () => void
  onSave: () => void
}

export function StoryEvent({
  item,
  layout = 'text',
  favorited,
  onRead,
  onShare,
  onSave,
}: Props) {
  const m = t()
  const location = item.place?.label || item.place?.city
  const photo =
    item.media?.url && isLikelyPhotograph(item.media.url, item.media.caption)
      ? item.media
      : undefined
  const resolvedLayout = photo ? layout : layout === 'person' ? 'person' : 'text'
  const headline = eventHeadline(item)
  const lede = eventLede(item)
  const kicker =
    item.category === 'deaths'
      ? 'Died'
      : item.category === 'births'
        ? null
        : [location, item.distanceKm != null ? formatDistanceKm(item.distanceKm) : null]
            .filter(Boolean)
            .join(' · ') || null

  return (
    <article
      className={`story-event story-event--${resolvedLayout}`}
      id={item.id}
      data-year={item.year ?? ''}
      data-precision={item.precision}
      data-category={item.category}
    >
      {photo && resolvedLayout !== 'text' ? (
        <figure className="story-event__figure">
          <SafeImage
            className="story-event__photo"
            src={photo.url || photo.thumbUrl}
            alt={photo.caption || headline}
          />
          {photo.caption || photo.credit ? (
            <figcaption className="credit">
              {photo.caption ? `${photo.caption.replace(/_/g, ' ')}. ` : ''}
              {photo.credit}
              {photo.license?.name ? ` · ${photo.license.name}` : ''}
              {item.year ? ` · ${item.year}` : ''}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
      <div className="story-event__body">
        {kicker ? <p className="kicker">{kicker}</p> : null}
        <h3>{headline}</h3>
        {lede ? <p className="story-event__lede">{lede}</p> : null}
        <p className="story-event__actions">
          <button type="button" onClick={onRead}>
            {m.readMore}
          </button>
          {item.sourceUrl ? (
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
              {m.source}
            </a>
          ) : (
            <span>{item.source}</span>
          )}
          <button type="button" onClick={onShare}>
            {m.share}
          </button>
          <button type="button" onClick={onSave}>
            {favorited ? m.saved : m.save}
          </button>
        </p>
      </div>
    </article>
  )
}
