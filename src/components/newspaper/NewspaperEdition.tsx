import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { itemsByCategory } from '../../data/aggregator'
import { t } from '../../i18n'
import { formatDisplayDate } from '../../lib/dates'
import {
  filterHistoryItems,
  hasExactDateItems,
  partitionExactAndContext,
} from '../../lib/historyFilter'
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

function renderSections(
  items: HistoryItem[],
  isFavorite: (id: string) => boolean,
  onToggleFavorite: (item: HistoryItem) => void,
) {
  const byCat = itemsByCategory({
    date: '',
    fetchedAt: '',
    items,
    providers: [],
    errors: [],
  })
  return SECTION_ORDER.map((category) => {
    const sectionItems = byCat[category]
    if (!sectionItems?.length) return null
    return (
      <NewspaperSection
        key={category}
        category={category}
        items={sectionItems}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
    )
  })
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

  const { exact, context } = useMemo(
    () => partitionExactAndContext(visibleItems),
    [visibleItems],
  )

  const hasAny = visibleItems.length > 0
  const hasExact = hasExactDateItems(bundle.items, selectedYear)
  const hasExactEvents = exact.some(
    (i) => i.category === 'events' || i.category === 'selected',
  )
  const emptyMessage =
    !includeOtherYears && !hasExact && context.length === 0
      ? m.emptyExactDay
      : m.emptyDay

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
          {!includeOtherYears && !hasExactEvents ? (
            <p className="newspaper__exact-note" role="status">
              {m.emptyExactEvents}
            </p>
          ) : null}

          {includeOtherYears ? (
            <div className="newspaper__grid">
              {renderSections(visibleItems, isFavorite, onToggleFavorite)}
            </div>
          ) : (
            <>
              {exact.length ? (
                <div className="newspaper__grid">
                  {renderSections(exact, isFavorite, onToggleFavorite)}
                </div>
              ) : (
                <EmptyState message={m.emptyExactDay} />
              )}

              {context.length ? (
                <section className="newspaper__context" aria-labelledby="year-context-heading">
                  <header className="newspaper__context-header">
                    <h2 id="year-context-heading">{m.yearContextTitle}</h2>
                    <p>{m.yearContextLead}</p>
                  </header>
                  <div className="newspaper__grid">
                    {renderSections(context, isFavorite, onToggleFavorite)}
                  </div>
                </section>
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  )
}
