import { useEffect } from 'react'
import type { HistoryItem } from '../../types/history'
import { t } from '../../i18n'
import { SafeImage } from './SafeImage'

type Props = {
  item: HistoryItem
  onClose: () => void
}

export function ReadMore({ item, onClose }: Props) {
  const m = t()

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
        {item.media?.url ? (
          <SafeImage src={item.media.url} alt={item.media.caption || item.title} />
        ) : null}
        {item.place?.label ? <p className="kicker">{item.place.label}</p> : null}
        <h2 id="read-more-title">{item.title}</h2>
        {item.summary ? <p>{item.summary}</p> : null}
        {item.media?.credit ? (
          <p className="credit">
            {item.media.credit}
            {item.media.license?.name ? ` · ${item.media.license.name}` : ''}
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
