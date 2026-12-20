import { siteConfig } from '../config/site'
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

export function siteOriginUrl(): string {
  return siteConfig.canonicalUrl
}

export function buildDateUrl(iso: string, eventId?: string): string {
  const url = new URL(siteConfig.canonicalUrl)
  url.searchParams.set('date', iso)
  if (eventId) url.searchParams.set('event', eventId)
  return url.toString()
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
  lines.push(siteConfig.canonicalUrl)
  return lines.filter(Boolean).join('\n')
}

export function shareDisplayDate(iso: string): string {
  return formatDisplayDate(iso)
}

export type PosterOptions = {
  dateLabel: string
  weekday: string
  facts: string[]
  hideYear: boolean
  photoUrl?: string
  format: 'portrait' | 'story'
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): number {
  const words = text.split(/\s+/)
  let line = ''
  let lines = 0
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y)
      y += lineHeight
      lines += 1
      line = word
      if (lines >= maxLines) return y
    } else {
      line = test
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, y)
    y += lineHeight
  }
  return y
}

async function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = url
  })
}

/** Editorial poster. Returns a data URL, or null if canvas is unavailable. */
export async function renderPoster(
  canvas: HTMLCanvasElement,
  opts: PosterOptions,
): Promise<string | null> {
  const portrait = opts.format === 'portrait'
  canvas.width = 1080
  canvas.height = portrait ? 1350 : 1920
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = '#F8F7F4'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = '#191919'
  ctx.font = '500 28px Inter, sans-serif'
  ctx.fillText('THE DAY I WAS BORN', 80, 110)

  ctx.font = '500 72px "Playfair Display", Georgia, serif'
  const dateText = opts.hideYear
    ? opts.dateLabel.replace(/,?\s*\d{4}$/, '')
    : opts.dateLabel
  wrapText(ctx, dateText, 80, 220, 920, 84, 3)

  ctx.fillStyle = '#666666'
  ctx.font = '400 32px Inter, sans-serif'
  ctx.fillText(opts.weekday, 80, 430)

  let y = 500
  if (opts.photoUrl) {
    const img = await loadImage(opts.photoUrl)
    if (img) {
      const h = portrait ? 420 : 640
      ctx.drawImage(img, 80, y, 920, h)
      y += h + 48
    }
  }

  ctx.fillStyle = '#191919'
  ctx.font = '400 30px Inter, sans-serif'
  for (const fact of opts.facts.slice(0, portrait ? 3 : 5)) {
    y = wrapText(ctx, fact, 80, y, 920, 42, 3) + 18
  }

  ctx.fillStyle = '#B84432'
  ctx.font = 'italic 32px "Playfair Display", Georgia, serif'
  ctx.fillText('What happened on your birthday?', 80, canvas.height - 140)

  ctx.fillStyle = '#666666'
  ctx.font = '400 22px Inter, sans-serif'
  ctx.fillText('denislopdev.github.io/the-day-i-was-born', 80, canvas.height - 80)

  try {
    return canvas.toDataURL('image/png')
  } catch {
    return null
  }
}

/** Draw a simple share card to a canvas. Returns null if canvas unavailable. */
export function renderShareCard(
  canvas: HTMLCanvasElement,
  opts: ShareOptions & { theme: 'light' | 'dark' },
): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.width = 1080
  canvas.height = 1350
  void renderPoster(canvas, {
    dateLabel: opts.displayDate ?? '',
    weekday: '',
    facts: opts.highlight ? [opts.highlight] : [],
    hideYear: !opts.includeFullDate && !opts.includeYearOnly,
    format: 'portrait',
  })
}
