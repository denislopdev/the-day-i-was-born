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

    const controller = new AbortController()
    setLoading(true)
    setError(null)
    setBundle(null)

    fetchHistoryForDate(date, {
      signal: controller.signal,
      onProgress: (partial) => {
        if (controller.signal.aborted) return
        setBundle(partial)
        if (partial.items.length) setLoading(false)
      },
    })
      .then((result) => {
        if (controller.signal.aborted) return
        setBundle(result)
        if (!result.items.length && result.errors.length) {
          setError(result.errors.map((e) => `${e.provider}: ${e.message}`).join('; '))
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Failed to load history')
        setBundle(null)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => {
      controller.abort()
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
