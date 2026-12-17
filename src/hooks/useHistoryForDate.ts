import { useEffect, useState } from 'react'
import { fetchHistoryForDate } from '../data/aggregator'
import type { HistoryBundle } from '../types/history'

export function useHistoryForDate(date: Date | null) {
  const [bundle, setBundle] = useState<HistoryBundle | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!date) {
      setBundle(null)
      setLoading(false)
      setError(null)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    fetchHistoryForDate(date)
      .then((result) => {
        if (cancelled) return
        setBundle(result)
        if (!result.items.length && result.errors.length) {
          setError(result.errors.map((e) => `${e.provider}: ${e.message}`).join('; '))
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Failed to load history')
        setBundle(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [date])

  const reload = async () => {
    if (!date) return
    setLoading(true)
    setError(null)
    try {
      const result = await fetchHistoryForDate(date, { skipCache: true })
      setBundle(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history')
    } finally {
      setLoading(false)
    }
  }

  return { bundle, loading, error, reload }
}
