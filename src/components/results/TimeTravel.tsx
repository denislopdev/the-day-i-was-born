import { useEffect, useMemo, useState } from 'react'

type Props = {
  birth: Date
  onDone: () => void
}

function yearSteps(from: number, to: number): number[] {
  if (from <= to) return [to]
  const span = from - to
  const marks = [from]
  for (const step of [10, 20, 30, 40, 50, 60, 80, 100]) {
    const y = from - step
    if (y > to && from - y < span) marks.push(y)
  }
  marks.push(to)
  return [...new Set(marks)].sort((a, b) => b - a)
}

export function TimeTravel({ birth, onDone }: Props) {
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const years = useMemo(
    () => yearSteps(new Date().getFullYear(), birth.getFullYear()),
    [birth],
  )
  const [index, setIndex] = useState(0)
  const [showDate, setShowDate] = useState(reduced)

  useEffect(() => {
    if (reduced) {
      onDone()
      return
    }
    const timers: number[] = []
    years.forEach((_, i) => {
      timers.push(window.setTimeout(() => setIndex(i), i * 220))
    })
    const endYears = years.length * 220
    timers.push(window.setTimeout(() => setShowDate(true), endYears))
    timers.push(window.setTimeout(() => onDone(), Math.min(2400, endYears + 700)))
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [onDone, reduced, years])

  const weekday = birth.toLocaleDateString('en-US', { weekday: 'long' })
  const full = birth.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="time-travel" role="status" aria-live="polite">
      {showDate ? (
        <p className="time-travel__date">
          <span>{weekday}</span>
          <strong>{full}</strong>
        </p>
      ) : (
        <p className="time-travel__year">{years[index]}</p>
      )}
    </div>
  )
}
