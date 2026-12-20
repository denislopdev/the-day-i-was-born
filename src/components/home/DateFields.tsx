import { t } from '../../i18n'

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

type Props = {
  day: string
  month: string
  year: string
  onDay: (value: string) => void
  onMonth: (value: string) => void
  onYear: (value: string) => void
}

export function DateFields({ day, month, year, onDay, onMonth, onYear }: Props) {
  const m = t()
  return (
    <div className="date-fields">
      <label className="date-fields__field">
        <span>{m.dayLabel}</span>
        <input
          inputMode="numeric"
          autoComplete="bday-day"
          maxLength={2}
          value={day}
          onChange={(e) => onDay(e.target.value.replace(/[^\d]/g, '').slice(0, 2))}
          aria-label={m.dayLabel}
        />
      </label>
      <label className="date-fields__field date-fields__field--month">
        <span>{m.monthLabel}</span>
        <select
          value={month}
          onChange={(e) => onMonth(e.target.value)}
          aria-label={m.monthLabel}
        >
          <option value="">Month</option>
          {MONTHS.map((name, index) => (
            <option key={name} value={String(index + 1)}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="date-fields__field">
        <span>{m.yearLabel}</span>
        <input
          inputMode="numeric"
          autoComplete="bday-year"
          maxLength={4}
          value={year}
          onChange={(e) => onYear(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
          aria-label={m.yearLabel}
        />
      </label>
    </div>
  )
}
