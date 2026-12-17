import { useMemo, useState } from 'react'
import { t } from '../../i18n'
import { clampYear } from '../../lib/dates'

type Props = {
  birthYear: number
  onYearChange: (year: number) => void
  activeYear: number
}

export function TimeMachine({ birthYear, onYearChange, activeYear }: Props) {
  const m = t()
  const maxYear = new Date().getFullYear()
  const years = useMemo(() => {
    const span = Math.max(1, maxYear - birthYear)
    const step = span > 40 ? 5 : span > 20 ? 2 : 1
    const list: number[] = []
    for (let y = birthYear; y <= maxYear; y += step) list.push(y)
    if (list[list.length - 1] !== maxYear) list.push(maxYear)
    return list
  }, [birthYear, maxYear])

  const [draft, setDraft] = useState(String(activeYear))

  return (
    <section className="feature-block" aria-labelledby="tm-title">
      <h2 id="tm-title">{m.timeMachine.title}</h2>
      <p className="feature-block__lead">{m.timeMachine.lead}</p>
      <div className="time-machine">
        <input
          type="range"
          min={birthYear}
          max={maxYear}
          value={activeYear}
          aria-label={m.timeMachine.title}
          onChange={(e) => {
            const y = Number(e.target.value)
            setDraft(String(y))
            onYearChange(y)
          }}
        />
        <div className="time-machine__years" aria-hidden="true">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              className={y === activeYear ? 'is-active' : undefined}
              onClick={() => {
                setDraft(String(y))
                onYearChange(y)
              }}
            >
              {y}
            </button>
          ))}
        </div>
        <form
          className="time-machine__jump"
          onSubmit={(e) => {
            e.preventDefault()
            const y = clampYear(Number(draft), birthYear, maxYear)
            setDraft(String(y))
            onYearChange(y)
          }}
        >
          <label htmlFor="jump-year">{m.timeMachine.jump}</label>
          <input
            id="jump-year"
            type="number"
            min={birthYear}
            max={maxYear}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className="btn btn--ghost">
            Go
          </button>
        </form>
      </div>
    </section>
  )
}
