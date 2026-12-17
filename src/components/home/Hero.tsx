import { t } from '../../i18n'
import { DatePicker } from './DatePicker'

type Props = {
  value: string
  error: string | null
  onChange: (value: string) => void
  onSubmit: () => void
}

export function Hero({ value, error, onChange, onSubmit }: Props) {
  const m = t()
  return (
    <section className="hero" aria-labelledby="hero-brand">
      <div className="hero__atmosphere" aria-hidden="true" />
      <div className="hero__content">
        <p className="hero__edition">Vol. I · Personal Edition</p>
        <h1 id="hero-brand" className="hero__brand">
          {m.brand}
        </h1>
        <p className="hero__slogan">{m.slogan}</p>
        <p className="hero__lead">{m.subtitle}</p>
        <DatePicker value={value} error={error} onChange={onChange} onSubmit={onSubmit} />
      </div>
    </section>
  )
}
