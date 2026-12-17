import {
  addYears,
  differenceInCalendarDays,
  format,
  isValid,
  parseISO,
  setYear,
  startOfDay,
} from 'date-fns'

export function parseBirthDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = parseISO(value)
  if (!isValid(date)) return null
  const [y, m, d] = value.split('-').map(Number)
  if (date.getFullYear() !== y || date.getMonth() + 1 !== m || date.getDate() !== d) {
    return null
  }
  return startOfDay(date)
}

export function toIsoDate(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function formatDisplayDate(date: Date | string, locale = 'en-US'): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  if (!isValid(d)) return ''
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d)
}

export function monthDayPath(date: Date): { mm: string; dd: string } {
  return {
    mm: String(date.getMonth() + 1).padStart(2, '0'),
    dd: String(date.getDate()).padStart(2, '0'),
  }
}

export function nextBirthdayOnOrAfter(birth: Date, from: Date = new Date()): Date {
  const base = startOfDay(from)
  let next = setYear(birth, base.getFullYear())
  next = startOfDay(next)
  if (next < base) {
    next = addYears(next, 1)
  }
  return next
}

export function daysUntilNextBirthday(birth: Date, from: Date = new Date()): number {
  return differenceInCalendarDays(nextBirthdayOnOrAfter(birth, from), startOfDay(from))
}

export function clampYear(year: number, min = 1, max = new Date().getFullYear()): number {
  return Math.min(max, Math.max(min, year))
}

export function isFutureDate(date: Date, today = new Date()): boolean {
  return startOfDay(date) > startOfDay(today)
}
