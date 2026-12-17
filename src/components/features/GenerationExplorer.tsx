import { t } from '../../i18n'
import { GENERATIONS, generationForYear } from '../../lib/generations'

type Props = {
  birthYear: number
}

export function GenerationExplorer({ birthYear }: Props) {
  const m = t()
  const current = generationForYear(birthYear)

  return (
    <section className="feature-block" aria-labelledby="gen-title">
      <h2 id="gen-title">{m.generation.title}</h2>
      <p className="feature-block__lead">{m.generation.lead}</p>
      {current ? (
        <div className="generation-focus">
          <h3>{current.name}</h3>
          <p className="muted">
            {current.startYear}
            {current.endYear != null ? `–${current.endYear}` : '–present'} · birth year{' '}
            {birthYear}
          </p>
          <p>{current.summary}</p>
        </div>
      ) : (
        <p className="muted">{m.generation.none}</p>
      )}
      <ul className="generation-timeline" aria-label="Generation bands">
        {GENERATIONS.map((g) => (
          <li
            key={g.id}
            className={g.id === current?.id ? 'is-active' : undefined}
            aria-current={g.id === current?.id ? 'true' : undefined}
          >
            <strong>{g.name}</strong>
            <span>
              {g.startYear}
              {g.endYear != null ? `–${g.endYear}` : '–'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
