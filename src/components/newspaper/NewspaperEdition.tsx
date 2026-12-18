import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { itemsByCategory } from '../../data/aggregator'
import { t } from '../../i18n'
import { formatDisplayDate } from '../../lib/dates'
import { filterHistoryItems, hasExactDateItems } from '../../lib/historyFilter'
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
  selectedYear: number
  isFavorite: (id: string) => boolean
  onToggleFavorite: (item: HistoryItem) => void
  onReload: () => void
}

export function NewspaperEdition({
  bundle,
  selectedYear,
  isFavorite,
  onToggleFavorite,
  onReload,
}: Props) {
  const m = t()
  const [includeOtherYears, setIncludeOtherYears] = useState(false)

  const visibleItems = useMemo(
    () =>
      filterHistoryItems(bundle.items, {
        selectedYear,
        includeOtherYears,
      }),
    [bundle.items, selectedYear, includeOtherYears],
  )

  const byCat = itemsByCategory({ ...bundle, items: visibleItems })
  const hasAny = visibleItems.length > 0
  const hasExact = hasExactDateItems(bundle.items, selectedYear)
  const emptyMessage =
    !includeOtherYears && !hasExact ? m.emptyExactDay : m.emptyDay

  return (
    <div className="newspaper">
      <header className="newspaper__masthead">
        <p className="newspaper__kicker">Personal historical edition</p>
        <h1 className="newspaper__date">{formatDisplayDate(bundle.date)}</h1>
        <p className="newspaper__precision-note">{m.precisionHelp}</p>
        <label className="newspaper__years-toggle">
          <input
            type="checkbox"
            checked={includeOtherYears}
            onChange={(e) => setIncludeOtherYears(e.target.checked)}
          />{' '}
          <span>
            {m.includeOtherYears}
            <span className="newspaper__years-toggle-help">{m.includeOtherYearsHelp}</span>
          </span>
        </label>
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
        <EmptyState message={emptyMessage} />
      ) : (
        <>
          {!includeOtherYears && !hasExact ? (
            <p className="newspaper__exact-note" role="status">
              {m.emptyExactDay}
            </p>
          ) : null}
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
        </>
      )}
    </div>
  )
}
