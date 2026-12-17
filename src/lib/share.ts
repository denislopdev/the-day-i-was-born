import { formatDisplayDate } from './dates'

export type ShareOptions = {
  brand: string
  slogan: string
  displayDate?: string
  birthYear?: number
  highlight?: string
  includeFullDate: boolean
  includeYearOnly: boolean
}

export function buildShareText(opts: ShareOptions): string {
  const lines = [opts.brand, opts.slogan]
  if (opts.includeFullDate && opts.displayDate) {
    lines.push(`Born ${opts.displayDate}`)
  } else if (opts.includeYearOnly && opts.birthYear != null) {
    lines.push(`Class of ${opts.birthYear}`)
  }
  if (opts.highlight) {
    lines.push(opts.highlight)
  }
  lines.push('https://denislopdev.github.io/the-day-i-was-born/')
  return lines.filter(Boolean).join('\n')
}

export function shareDisplayDate(iso: string): string {
  return formatDisplayDate(iso)
}

/** Draw a simple share card to a canvas. Returns null if canvas unavailable. */
export function renderShareCard(
  canvas: HTMLCanvasElement,
  opts: ShareOptions & { theme: 'light' | 'dark' },
): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const w = canvas.width
  const h = canvas.height
  const light = opts.theme === 'light'

  const bg = light ? '#f3e6d0' : '#1a1510'
  const ink = light ? '#2c2416' : '#f0e2cc'
  const accent = light ? '#8b5a2b' : '#d4a574'

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // paper grain bands
  ctx.globalAlpha = 0.06
  for (let y = 0; y < h; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? '#000' : '#fff'
    ctx.fillRect(0, y, w, 2)
  }
  ctx.globalAlpha = 1

  ctx.strokeStyle = accent
  ctx.lineWidth = 3
  ctx.strokeRect(24, 24, w - 48, h - 48)

  ctx.fillStyle = ink
  ctx.font = '700 42px "Cormorant Garamond", Georgia, serif'
  ctx.fillText(opts.brand, 48, 100)

  ctx.fillStyle = accent
  ctx.font = 'italic 22px "Source Serif 4", Georgia, serif'
  ctx.fillText(opts.slogan, 48, 140)

  let y = 210
  ctx.fillStyle = ink
  ctx.font = '600 28px "Source Serif 4", Georgia, serif'
  if (opts.includeFullDate && opts.displayDate) {
    ctx.fillText(opts.displayDate, 48, y)
    y += 48
  } else if (opts.includeYearOnly && opts.birthYear != null) {
    ctx.fillText(`Class of ${opts.birthYear}`, 48, y)
    y += 48
  }

  if (opts.highlight) {
    ctx.font = '400 20px "IBM Plex Sans", sans-serif'
    const words = opts.highlight.split(' ')
    let line = ''
    for (const word of words) {
      const test = line ? `${line} ${word}` : word
      if (ctx.measureText(test).width > w - 96) {
        ctx.fillText(line, 48, y)
        y += 28
        line = word
      } else {
        line = test
      }
    }
    if (line) ctx.fillText(line, 48, y)
  }
}
