import { useEffect, useRef, useState } from 'react'
import { t } from '../../i18n'
import { buildDateUrl, renderPoster } from '../../lib/share'

type Props = {
  iso: string
  dateLabel: string
  weekday: string
  facts: string[]
  eventId?: string
  photoUrl?: string
  onClose: () => void
}

export function ShareSheet({
  iso,
  dateLabel,
  weekday,
  facts,
  eventId,
  photoUrl,
  onClose,
}: Props) {
  const m = t()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [hideYear, setHideYear] = useState(false)
  const [format, setFormat] = useState<'portrait' | 'story'>('portrait')
  const [copied, setCopied] = useState(false)
  const url = buildDateUrl(iso, eventId)
  const text = `${dateLabel}\n${facts[0] ?? ''}\n${url}`

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    void renderPoster(canvas, {
      dateLabel,
      weekday,
      facts,
      hideYear,
      photoUrl,
      format,
    }).then(setPreview)
  }, [dateLabel, weekday, facts, hideYear, photoUrl, format])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const encoded = encodeURIComponent(url)
  const encodedText = encodeURIComponent(text)

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="share-title">
      <button type="button" className="modal__backdrop" aria-label={m.close} onClick={onClose} />
      <div className="modal__panel share-sheet">
        <button type="button" className="modal__close" onClick={onClose} aria-label={m.close}>
          ×
        </button>
        <h2 id="share-title">{m.share}</h2>
        <div className="share-sheet__links">
          {typeof navigator !== 'undefined' && navigator.share ? (
            <button
              type="button"
              className="text-link"
              onClick={() => void navigator.share({ title: dateLabel, text, url })}
            >
              {m.shareUi.native}
            </button>
          ) : null}
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`} target="_blank" rel="noreferrer">
            {m.shareUi.facebook}
          </a>
          <a href={`https://wa.me/?text=${encodedText}`} target="_blank" rel="noreferrer">
            {m.shareUi.whatsapp}
          </a>
          <a href={`https://twitter.com/intent/tweet?url=${encoded}&text=${encodedText}`} target="_blank" rel="noreferrer">
            {m.shareUi.x}
          </a>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              void navigator.clipboard.writeText(url).then(() => {
                setCopied(true)
                window.setTimeout(() => setCopied(false), 1500)
              })
            }}
          >
            {copied ? m.shareUi.copied : m.shareUi.copy}
          </button>
        </div>
        <p className="muted">{m.shareUi.preview}</p>
        <div className="share-sheet__opts">
          <label>
            <input type="checkbox" checked={hideYear} onChange={(e) => setHideYear(e.target.checked)} />
            {m.shareUi.hideYear}
          </label>
          <button type="button" className="text-link" onClick={() => setFormat('portrait')}>
            {m.shareUi.portrait}
          </button>
          <button type="button" className="text-link" onClick={() => setFormat('story')}>
            {m.shareUi.story}
          </button>
        </div>
        <canvas ref={canvasRef} className="share-sheet__canvas" hidden />
        {preview ? <img src={preview} alt="" className="share-sheet__preview" /> : null}
        {preview ? (
          <a className="btn-primary" href={preview} download={`the-day-i-was-born-${iso}.png`}>
            {m.shareUi.download}
          </a>
        ) : null}
      </div>
    </div>
  )
}
