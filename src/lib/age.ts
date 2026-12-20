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
    ...nextMilestone(years),
  }
}

const MILESTONES = [18, 21, 30, 40, 50, 60, 70, 80, 90, 100]

function nextMilestone(years: number): {
  nextMilestoneBirthday: number | null
  yearsUntilMilestone: number | null
} {
  const next = MILESTONES.find((m) => m > years) ?? null
  return {
    nextMilestoneBirthday: next,
    yearsUntilMilestone: next == null ? null : next - years,
  }
}
