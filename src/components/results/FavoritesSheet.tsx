import type { HistoryItem } from '../../types/history'
import { t } from '../../i18n'

type Props = {
  items: HistoryItem[]
  onClose: () => void
  onRemove: (id: string) => void
  onOpen: (item: HistoryItem) => void
}

export function FavoritesSheet({ items, onClose, onRemove, onOpen }: Props) {
  const m = t()
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="fav-title">
      <button type="button" className="modal__backdrop" aria-label={m.close} onClick={onClose} />
      <div className="modal__panel">
        <button type="button" className="modal__close" onClick={onClose} aria-label={m.close}>
          ×
        </button>
        <h2 id="fav-title">{m.favorites.title}</h2>
        {items.length === 0 ? (
          <p className="muted">{m.favorites.empty}</p>
        ) : (
          <ul className="fav-list">
            {items.map((item) => (
              <li key={item.id}>
                <button type="button" className="text-link" onClick={() => onOpen(item)}>
                  {item.title}
                </button>
                <button type="button" className="text-link" onClick={() => onRemove(item.id)}>
                  {m.favorites.remove}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
