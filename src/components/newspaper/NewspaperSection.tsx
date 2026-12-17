import { t } from '../../i18n'
import type { HistoryCategory, HistoryItem } from '../../types/history'
import { EmptyState } from './EmptyState'
import { EventItem } from './EventItem'

type Props = {
  category: HistoryCategory
  items: HistoryItem[]
  isFavorite: (id: string) => boolean
  onToggleFavorite: (item: HistoryItem) => void
}

export function NewspaperSection({
  category,
  items,
  isFavorite,
  onToggleFavorite,
}: Props) {
  const m = t()
  const title = m.sections[category]

  return (
    <section className="paper-section" aria-labelledby={`section-${category}`}>
      <header className="paper-section__header">
        <h2 id={`section-${category}`}>{title}</h2>
      </header>
      {items.length === 0 ? (
        <EmptyState message={m.emptySection} />
      ) : (
        <div className="paper-section__list">
          {items.map((item) => (
            <EventItem
              key={item.id}
              item={item}
              favorited={isFavorite(item.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </section>
  )
}
