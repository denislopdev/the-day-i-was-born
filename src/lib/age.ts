import {
  differenceInCalendarDays,
  differenceInCalendarMonths,
  differenceInYears,
  addYears,
  addMonths,
  startOfDay,
} from 'date-fns'
import type { AgeBreakdown } from '../types/history'
import { daysUntilNextBirthday, nextBirthdayOnOrAfter, toIsoDate } from './dates'

export function computeAge(birth: Date, today: Date = new Date()): AgeBreakdown {
  const from = startOfDay(birth)
  const to = startOfDay(today)

  const years = Math.max(0, differenceInYears(to, from))
  const afterYears = addYears(from, years)
  const months = Math.max(0, differenceInCalendarMonths(to, afterYears))
  const afterMonths = addMonths(afterYears, months)
  const days = Math.max(0, differenceInCalendarDays(to, afterMonths))
  const totalDays = Math.max(0, differenceInCalendarDays(to, from))

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    totalMonthsApprox: years * 12 + months,
    nextBirthday: toIsoDate(nextBirthdayOnOrAfter(from, to)),
    daysUntilNextBirthday: daysUntilNextBirthday(from, to),
  }
}
