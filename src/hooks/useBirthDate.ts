import { useCallback, useState } from 'react'
import { isFutureDate, parseBirthDate, toIsoDate } from '../lib/dates'

const KEY = 'tdiwb:last-date'

function readStored(): string {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

export function useBirthDate(initial?: string) {
  const [iso, setIso] = useState(() => initial || readStored())
  const [error, setError] = useState<string | null>(null)

  const setDate = useCallback((value: string) => {
    const parsed = parseBirthDate(value)
    if (!parsed) {
      setError('Enter a valid calendar date.')
      setIso(value)
      return false
    }
    if (isFutureDate(parsed)) {
      setError('Birth date cannot be in the future.')
      setIso(value)
      return false
    }
    setError(null)
    setIso(toIsoDate(parsed))
    try {
      localStorage.setItem(KEY, toIsoDate(parsed))
    } catch {
      // local only — ignore
    }
    return true
  }, [])

  const remember = useCallback((value: string) => {
    try {
      localStorage.setItem(KEY, value)
    } catch {
      // ignore
    }
  }, [])

  const date = iso ? parseBirthDate(iso) : null

  return { iso, date, error, setDate, remember }
}
