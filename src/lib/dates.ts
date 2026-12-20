import {
  addYears,
  differenceInCalendarDays,
  format,
  isValid,
  parseISO,
  setYear,
  startOfDay,
} from 'date-fns'

export const MIN_BIRTH_YEAR = 1800

export function daysInMonth(year: number, month: number): number {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return 0
  }
  return new Date(year, month, 0).getDate()
}

export function isLeapYear(year: number): boolean {
  return daysInMonth(year, 2) === 29
}

export function parseBirthDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = parseISO(value)
  if (!isValid(date)) return null
  const [y, m, d] = value.split('-').map(Number)
  if (date.getFullYear() !== y || date.getMonth() + 1 !== m || date.getDate() !== d) {
    return null
  }
  if (y < MIN_BIRTH_YEAR) return null
  return startOfDay(date)
}

export function validateDateParts(
  day: string,
  month: string,
  year: string,
  today = new Date(),
): { iso?: string; error?: string } {
  const d = Number(day)
  const m = Number(month)
  const y = Number(year)
  if (!day.trim() || !month.trim() || !year.trim()) {
    return { error: 'Enter a day, month, and year.' }
  }
  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) {
    return { error: 'Use numbers for the day, month, and year.' }
  }
  if (y < MIN_BIRTH_YEAR) {
    return { error: `Years begin at ${MIN_BIRTH_YEAR}.` }
  }
  if (m < 1 || m > 12) {
    return { error: 'Month must be between 1 and 12.' }
  }
  const maxDay = daysInMonth(y, m)
  if (d < 1 || d > maxDay) {
    if (m === 2 && d === 29 && !isLeapYear(y)) {
      return { error: `${y} is not a leap year, so February has 28 days.` }
    }
    return { error: `That month has ${maxDay} days.` }
  }
  const iso = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  const parsed = parseBirthDate(iso)
  if (!parsed) return { error: 'Enter a valid calendar date.' }
  if (isFutureDate(parsed, today)) {
    return { error: 'Birth date cannot be in the future.' }
  }
  return { iso }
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

export function formatLongDate(date: Date | string, locale = 'en-US'): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  if (!isValid(d)) return ''
  return new Intl.DateTimeFormat(locale, {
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
