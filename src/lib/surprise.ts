/** Dates chosen because public chronicles usually hold records — not invented events. */
export const SURPRISE_DATES = [
  '1969-07-20',
  '1989-11-09',
  '1963-11-22',
  '1961-04-12',
  '1945-05-08',
  '1980-09-15',
  '1987-07-31',
  '1991-12-26',
  '2001-09-11',
  '1955-12-01',
  '1977-08-16',
  '1994-05-10',
  '1986-01-28',
  '1912-04-15',
  '1929-10-29',
  '1944-06-06',
  '1953-05-29',
  '1981-04-12',
  '1990-02-11',
  '2008-11-04',
] as const

export function pickSurpriseDate(exclude?: string): string {
  const pool = SURPRISE_DATES.filter((d) => d !== exclude)
  const list = pool.length ? pool : [...SURPRISE_DATES]
  return list[Math.floor(Math.random() * list.length)] ?? '1969-07-20'
}
