import { useEffect } from 'react'
import type { HistoryItem } from '../../types/history'
import { isLikelyPhotograph } from '../../lib/media'
import { eventHeadline, fullSourceText } from '../../lib/present'
import { t } from '../../i18n'
import { SafeImage } from './SafeImage'

type Props = {
  item: HistoryItem
  onClose: () => void
}

export function ReadMore({ item, onClose }: Props) {
  const m = t()
  const photo =
    item.media?.url && isLikelyPhotograph(item.media.url, item.media.caption) ? item.media : undefined
  const body = fullSourceText(item)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="read-more-title">
      <button type="button" className="modal__backdrop" aria-label={m.close} onClick={onClose} />
      <div className="modal__panel">
        <button type="button" className="modal__close" onClick={onClose} aria-label={m.close}>
          ×
        </button>
        {photo ? <SafeImage src={photo.url} alt={photo.caption || eventHeadline(item)} /> : null}
        {item.place?.label ? <p className="kicker">{item.place.label}</p> : null}
        <h2 id="read-more-title">{eventHeadline(item)}</h2>
        <p>{body}</p>
        {item.summary && item.summary !== body && !body.includes(item.summary) ? <p>{item.summary}</p> : null}
        {photo?.credit ? (
          <p className="credit">
            {photo.credit}
            {photo.license?.name ? ` · ${photo.license.name}` : ''}
          </p>
        ) : null}
        {item.sourceUrl ? (
          <p>
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
              {m.source}
            </a>
          </p>
        ) : (
          <p className="muted">{item.source}</p>
        )}
      </div>
    </div>
  )
}
