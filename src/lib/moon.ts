/** Approximate moon phase from a known new-moon epoch. Astronomical, not fabricated. */

const SYNODIC_DAYS = 29.530588853
const KNOWN_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14, 0)

export type MoonPhaseName =
  | 'New moon'
  | 'Waxing crescent'
  | 'First quarter'
  | 'Waxing gibbous'
  | 'Full moon'
  | 'Waning gibbous'
  | 'Last quarter'
  | 'Waning crescent'

export type MoonPhase = {
  name: MoonPhaseName
  /** 0 = new, 0.5 = full */
  cycle: number
  illumination: number
}

export function moonPhaseForDate(date: Date): MoonPhase {
  const utc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0)
  const days = (utc - KNOWN_NEW_MOON_UTC) / 86_400_000
  const cycle = ((days % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS / SYNODIC_DAYS
  const illumination = (1 - Math.cos(2 * Math.PI * cycle)) / 2
  return { name: phaseName(cycle), cycle, illumination }
}

function phaseName(cycle: number): MoonPhaseName {
  if (cycle < 0.03 || cycle >= 0.97) return 'New moon'
  if (cycle < 0.22) return 'Waxing crescent'
  if (cycle < 0.28) return 'First quarter'
  if (cycle < 0.47) return 'Waxing gibbous'
  if (cycle < 0.53) return 'Full moon'
  if (cycle < 0.72) return 'Waning gibbous'
  if (cycle < 0.78) return 'Last quarter'
  return 'Waning crescent'
}
