import { useState } from 'react'
import type { BirthPlace } from '../../hooks/useBirthPlace'
import { t } from '../../i18n'
import { validateDateParts } from '../../lib/dates'
import { Footer } from '../layout/Footer'
import { DateFields } from './DateFields'
import { PlaceField } from './PlaceField'

type Props = {
  initialIso?: string
  placeQuery: string
  onPlaceQuery: (value: string) => void
  onPlaceSelect: (place: BirthPlace) => void
  onSubmit: (iso: string) => void
  onSurprise: () => void
  fading?: boolean
  placeError?: string | null
}

function partsFromIso(iso?: string): { day: string; month: string; year: string } {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return { day: '', month: '', year: '' }
  const [year, month, day] = iso.split('-')
  return { day: String(Number(day)), month: String(Number(month)), year }
}

export function HomeView({
  initialIso,
  placeQuery,
  onPlaceQuery,
  onPlaceSelect,
  onSubmit,
  onSurprise,
  fading,
  placeError,
}: Props) {
  const m = t()
  const initial = partsFromIso(initialIso)
  const [day, setDay] = useState(initial.day)
  const [month, setMonth] = useState(initial.month)
  const [year, setYear] = useState(initial.year)
  const [error, setError] = useState<string | null>(null)

  return (
    <div className={`home ${fading ? 'home--fade' : ''}`}>
      <main className="home__main">
        <h1>{m.brand}</h1>
        <p className="home__lead">{m.slogan}</p>
        <form
          className="home__form"
          onSubmit={(e) => {
            e.preventDefault()
            const result = validateDateParts(day, month, year)
            if (result.error || !result.iso) {
              setError(result.error ?? 'Enter a valid calendar date.')
              return
            }
            setError(null)
            onSubmit(result.iso)
          }}
        >
          <DateFields
            day={day}
            month={month}
            year={year}
            onDay={setDay}
            onMonth={setMonth}
            onYear={setYear}
          />
          <PlaceField query={placeQuery} onQuery={onPlaceQuery} onSelect={onPlaceSelect} />
          {error || placeError ? (
            <p className="home__error" role="alert">
              {error || placeError}
            </p>
          ) : null}
          <button type="submit" className="btn-primary">
            {m.ctaExplore}
          </button>
        </form>
        <button type="button" className="text-link" onClick={onSurprise}>
          {m.surprise}
        </button>
      </main>
      <Footer />
    </div>
  )
}
