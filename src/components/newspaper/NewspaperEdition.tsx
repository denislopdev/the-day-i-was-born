import { Link } from 'react-router-dom'
import { itemsByCategory } from '../../data/aggregator'
import { t } from '../../i18n'
import { formatDisplayDate } from '../../lib/dates'
import type { HistoryBundle, HistoryCategory, HistoryItem } from '../../types/history'
import { EmptyState } from './EmptyState'
import { NewspaperSection } from './NewspaperSection'

const SECTION_ORDER: HistoryCategory[] = [
  'selected',
  'events',
  'births',
  'deaths',
  'holidays',
  'press',
  'culture',
  'science',
]

type Props = {
  bundle: HistoryBundle
  isFavorite: (id: string) => boolean
  onToggleFavorite: (item: HistoryItem) => void
  onReload: () => void
}

export function NewspaperEdition({
  bundle,
  isFavorite,
  onToggleFavorite,
  onReload,
}: Props) {
  const m = t()
  const byCat = itemsByCategory(bundle)
  const hasAny = bundle.items.length > 0

  return (
    <div className="newspaper">
      <header className="newspaper__masthead">
        <p className="newspaper__kicker">Personal historical edition</p>
        <h1 className="newspaper__date">{formatDisplayDate(bundle.date)}</h1>
        <p className="newspaper__precision-note">{m.precisionHelp}</p>
        <div className="newspaper__toolbar">
          <Link className="btn btn--ghost" to="/">
            {m.ctaChangeDate}
          </Link>
          <button type="button" className="btn btn--ghost" onClick={onReload}>
            {m.retry}
          </button>
          {bundle.providers.length ? (
            <span className="muted">Sources: {bundle.providers.join(', ')}</span>
          ) : null}
        </div>
      </header>

      {!hasAny ? (
        <EmptyState message={m.emptyDay} />
      ) : (
        <div className="newspaper__grid">
          {SECTION_ORDER.map((category) => {
            const items = byCat[category]
            if (!items?.length) return null
            return (
              <NewspaperSection
                key={category}
                category={category}
                items={items}
                isFavorite={isFavorite}
                onToggleFavorite={onToggleFavorite}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
