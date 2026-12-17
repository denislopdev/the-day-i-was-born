import { t } from '../../i18n'
import { computeAge } from '../../lib/age'
import { formatDisplayDate } from '../../lib/dates'

type Props = {
  birthDate: Date
}

export function AgeInNumbers({ birthDate }: Props) {
  const m = t()
  const age = computeAge(birthDate)

  const stats = [
    { label: m.age.years, value: age.years },
    { label: m.age.months, value: age.months },
    { label: m.age.days, value: age.days },
    { label: m.age.totalDays, value: age.totalDays.toLocaleString() },
    { label: m.age.totalWeeks, value: age.totalWeeks.toLocaleString() },
    {
      label: m.age.nextBirthday,
      value: formatDisplayDate(age.nextBirthday),
    },
    { label: m.age.daysUntil, value: age.daysUntilNextBirthday },
  ]

  return (
    <section className="feature-block" aria-labelledby="age-title">
      <h2 id="age-title">{m.age.title}</h2>
      <dl className="stat-list">
        {stats.map((s) => (
          <div key={s.label} className="stat-list__item">
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
