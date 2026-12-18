import type { BirthPlace } from '../../hooks/useBirthPlace'

type Props = {
  iso: string
  dateError: string | null
  onDateChange: (value: string) => void
  placeQuery: string
  place: BirthPlace | null
  placeLoading: boolean
  placeError: string | null
  onPlaceQueryChange: (value: string) => void
  onResolvePlace: () => void
  onPickMode: () => void
  pickMode: boolean
  includeOtherYears: boolean
  onIncludeOtherYears: (value: boolean) => void
  loadingHistory: boolean
}

export function BirthPanel({
  iso,
  dateError,
  onDateChange,
  placeQuery,
  place,
  placeLoading,
  placeError,
  onPlaceQueryChange,
  onResolvePlace,
  onPickMode,
  pickMode,
  includeOtherYears,
  onIncludeOtherYears,
  loadingHistory,
}: Props) {
  return (
    <section className="birth-panel" aria-label="Birth date and place">
      <h1 className="birth-panel__brand">The Day I Was Born</h1>
      <p className="birth-panel__slogan">The world on the day you arrived.</p>

      <label className="birth-panel__label" htmlFor="map-birth-date">
        Birth date
      </label>
      <input
        id="map-birth-date"
        className="birth-panel__input"
        type="date"
        value={iso}
        max={new Date().toISOString().slice(0, 10)}
        onChange={(e) => onDateChange(e.target.value)}
        required
      />
      {dateError ? (
        <p className="birth-panel__error" role="alert">
          {dateError}
        </p>
      ) : null}

      <label className="birth-panel__label" htmlFor="map-birth-place">
        Birth place
      </label>
      <div className="birth-panel__row">
        <input
          id="map-birth-place"
          className="birth-panel__input"
          type="search"
          placeholder="City or country"
          value={placeQuery}
          onChange={(e) => onPlaceQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              onResolvePlace()
            }
          }}
          autoComplete="off"
        />
        <button
          type="button"
          className="btn btn--primary birth-panel__go"
          onClick={onResolvePlace}
          disabled={placeLoading}
        >
          {placeLoading ? '…' : 'Find'}
        </button>
      </div>
      <div className="birth-panel__row birth-panel__row--tight">
        <button
          type="button"
          className={`btn btn--ghost${pickMode ? ' is-active' : ''}`}
          aria-pressed={pickMode}
          onClick={onPickMode}
        >
          {pickMode ? 'Tap map…' : 'Pick on map'}
        </button>
      </div>
      {placeError ? (
        <p className="birth-panel__error" role="alert">
          {placeError}
        </p>
      ) : null}
      {place ? (
        <p className="birth-panel__place muted" title={place.label}>
          {place.label}
        </p>
      ) : (
        <p className="birth-panel__place muted">Set a place to measure distance to events.</p>
      )}

      <label className="birth-panel__check">
        <input
          type="checkbox"
          checked={includeOtherYears}
          onChange={(e) => onIncludeOtherYears(e.target.checked)}
        />
        <span>Include same day in other years</span>
      </label>
      <p className="birth-panel__hint muted">
        Default shows your selected year only. Exact-date facts first; other years stay opt-in.
      </p>
      {loadingHistory ? <p className="birth-panel__loading">Gathering the day…</p> : null}
    </section>
  )
}
