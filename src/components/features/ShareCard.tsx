import { useEffect, useRef, useState } from 'react'
import { t } from '../../i18n'
import { buildShareText, renderShareCard, shareDisplayDate } from '../../lib/share'
import type { Theme } from '../../lib/theme'

type Props = {
  isoDate: string
  birthYear: number
  highlight?: string
  theme: Theme
}

export function ShareCard({ isoDate, birthYear, highlight, theme }: Props) {
  const m = t()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [includeFullDate, setIncludeFullDate] = useState(false)
  const [includeYearOnly, setIncludeYearOnly] = useState(true)
  const [copied, setCopied] = useState(false)

  const opts = {
    brand: m.brand,
    slogan: m.slogan,
    displayDate: shareDisplayDate(isoDate),
    birthYear,
    highlight,
    includeFullDate,
    includeYearOnly: includeYearOnly && !includeFullDate,
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = 900
    canvas.height = 506
    renderShareCard(canvas, { ...opts, theme })
  }, [opts.displayDate, opts.highlight, includeFullDate, includeYearOnly, theme, birthYear])

  const text = buildShareText(opts)

  return (
    <section className="feature-block" aria-labelledby="share-title">
      <h2 id="share-title">{m.share.title}</h2>
      <p className="feature-block__lead">{m.share.lead}</p>
      <p className="share-privacy">{m.share.privacy}</p>
      <div className="share-controls">
        <label>
          <input
            type="checkbox"
            checked={includeFullDate}
            onChange={(e) => setIncludeFullDate(e.target.checked)}
          />{' '}
          {m.share.includeDate}
        </label>
        <label>
          <input
            type="checkbox"
            checked={includeYearOnly && !includeFullDate}
            disabled={includeFullDate}
            onChange={(e) => setIncludeYearOnly(e.target.checked)}
          />{' '}
          {m.share.includeYearOnly}
        </label>
      </div>
      <canvas ref={canvasRef} className="share-canvas" aria-label="Share card preview" />
      <div className="share-actions">
        <button
          type="button"
          className="btn btn--primary"
          onClick={async () => {
            await navigator.clipboard.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 1600)
          }}
        >
          {copied ? m.share.copied : m.share.copy}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            const canvas = canvasRef.current
            if (!canvas) return
            const a = document.createElement('a')
            a.download = 'the-day-i-was-born-card.png'
            a.href = canvas.toDataURL('image/png')
            a.click()
          }}
        >
          {m.share.download}
        </button>
      </div>
      <pre className="share-text">{text}</pre>
    </section>
  )
}
