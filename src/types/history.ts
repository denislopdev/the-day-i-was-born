/** How precisely an item matches the queried calendar day. */
export type DatePrecision =
  | 'exact-date' // same month-day-year (rare for "on this day" feeds)
  | 'anniversary' // same month-day, any year (classic On This Day)
  | 'week' // within ±3 days of the anniversary in source year
  | 'month' // same month in source year
  | 'year' // year-level context only

export type HistoryCategory =
  | 'events'
  | 'births'
  | 'deaths'
  | 'holidays'
  | 'selected'
  | 'press'
  | 'culture'
  | 'science'

export type MediaLicense = {
  name: string
  url?: string
}

export type HistoryMedia = {
  url: string
  thumbUrl?: string
  caption?: string
  credit?: string
  license?: MediaLicense
  sourcePageUrl?: string
}

export type HistoryItem = {
  id: string
  title: string
  summary?: string
  year?: number
  month?: number
  day?: number
  precision: DatePrecision
  category: HistoryCategory
  source: string
  sourceUrl?: string
  media?: HistoryMedia
  tags?: string[]
}

export type HistoryBundle = {
  date: string // YYYY-MM-DD
  fetchedAt: string
  items: HistoryItem[]
  providers: string[]
  errors: Array<{ provider: string; message: string }>
}

export type GenerationInfo = {
  id: string
  name: string
  startYear: number
  endYear: number | null
  summary: string
}

export type AgeBreakdown = {
  years: number
  months: number
  days: number
  totalDays: number
  totalWeeks: number
  totalMonthsApprox: number
  nextBirthday: string
  daysUntilNextBirthday: number
}
