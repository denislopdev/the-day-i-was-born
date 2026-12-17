import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AgeInNumbers } from '../components/features/AgeInNumbers'
import { GenerationExplorer } from '../components/features/GenerationExplorer'
import { ShareCard } from '../components/features/ShareCard'
import { TimeMachine } from '../components/features/TimeMachine'
import { NewspaperEdition } from '../components/newspaper/NewspaperEdition'
import { Seo } from '../components/seo/Seo'
import { useThemeContext } from '../hooks/ThemeContext'
import { useFavorites } from '../hooks/useFavorites'
import { useHistoryForDate } from '../hooks/useHistoryForDate'
import { t } from '../i18n'
import { formatDisplayDate, parseBirthDate, toIsoDate } from '../lib/dates'

export function DayPage() {
  const m = t()
  const { date: dateParam } = useParams()
  const birth = dateParam ? parseBirthDate(dateParam) : null
  const { theme } = useThemeContext()
  const { toggle, has } = useFavorites()

  const [viewYear, setViewYear] = useState(() => birth?.getFullYear() ?? new Date().getFullYear())

  const viewDate = useMemo(() => {
    if (!birth) return null
    const d = new Date(birth)
    d.setFullYear(viewYear)
    return d
  }, [birth, viewYear])

  // Anniversary content uses month/day from birth; time machine adjusts year context label only
  // for LoC/offline year packs while keeping On This Day anniversary feed on birth month-day.
  const historyDate = useMemo(() => {
    if (!birth) return null
    // Keep month/day from birth; year from time machine for year-context providers.
    const d = new Date(birth)
    d.setFullYear(viewYear)
    return d
  }, [birth, viewYear])

  const { bundle, loading, error, reload } = useHistoryForDate(historyDate)

  if (!birth) {
    return (
      <div className="page-narrow">
        <p>Invalid date.</p>
        <Link to="/">{m.ctaChangeDate}</Link>
      </div>
    )
  }

  const display = formatDisplayDate(birth)
  const highlight = bundle?.items.find((i) => i.category === 'selected' || i.category === 'events')
    ?.title

  return (
    <>
      <Seo
        title={m.seo.dayTitle.replace('{date}', display)}
        description={m.subtitle}
        path={`/day/${toIsoDate(birth)}`}
      />
      <div className="day-page">
        {loading ? <p className="loading-banner">{m.loading}</p> : null}
        {error && !bundle?.items.length ? (
          <p className="error-banner" role="alert">
            {error}
          </p>
        ) : null}

        {bundle ? (
          <NewspaperEdition
            bundle={bundle}
            isFavorite={has}
            onToggleFavorite={toggle}
            onReload={reload}
          />
        ) : null}

        <div className="day-page__features">
          <TimeMachine
            birthYear={birth.getFullYear()}
            activeYear={viewYear}
            onYearChange={setViewYear}
          />
          <AgeInNumbers birthDate={birth} />
          <GenerationExplorer birthYear={birth.getFullYear()} />
          <ShareCard
            isoDate={toIsoDate(birth)}
            birthYear={birth.getFullYear()}
            highlight={highlight}
            theme={theme}
          />
        </div>
        {viewDate ? (
          <p className="muted time-machine-note">
            Time machine year: {viewYear}. Anniversary feeds still use{' '}
            {birth.toLocaleString('en-US', { month: 'long', day: 'numeric' })}; year-context sources
            follow the selected year.
          </p>
        ) : null}
      </div>
    </>
  )
}
