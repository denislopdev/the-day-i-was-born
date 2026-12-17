import { t } from '../../i18n'

type Props = {
  value: string
  error: string | null
  onChange: (value: string) => void
  onSubmit: () => void
}

export function DatePicker({ value, error, onChange, onSubmit }: Props) {
  const m = t()
  return (
    <form
      className="date-picker"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <label className="date-picker__label" htmlFor="birth-date">
        {m.dateLabel}
      </label>
      <div className="date-picker__row">
        <input
          id="birth-date"
          className="date-picker__input"
          type="date"
          value={value}
          max={new Date().toISOString().slice(0, 10)}
          onChange={(e) => onChange(e.target.value)}
          required
        />
        <button type="submit" className="btn btn--primary">
          {m.ctaExplore}
        </button>
      </div>
      <p className="date-picker__hint">{m.dateHint}</p>
      {error ? (
        <p className="date-picker__error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  )
}
