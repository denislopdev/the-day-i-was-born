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
  /** Year the photograph was taken, only when a source states it. */
  takenYear?: number
}

/** Optional map location — only set when geocoded or provided; never invented. */
export type HistoryPlace = {
  query?: string
  label?: string
  city?: string
  country?: string
  lat?: number
  lng?: number
  /** How confident the coordinates are. */
  status: 'located' | 'approx' | 'unknown'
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
  place?: HistoryPlace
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
  nextMilestoneBirthday: number | null
  yearsUntilMilestone: number | null
}

/** Normalized story event used by presentation. Coordinates only when verified. */
export type StoryEvent = {
  id: string
  date: string
  datePrecision: 'day'
  title: string
  description: string
  category: string
  city?: string
  country?: string
  latitude?: number
  longitude?: number
  distanceKm?: number
  imageUrl?: string
  imageCaption?: string
  imageCredit?: string
  imageLicense?: string
  sourceName: string
  sourceUrl?: string
}
