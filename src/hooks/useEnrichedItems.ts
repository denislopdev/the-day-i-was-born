import { useEffect, useState } from 'react'
import { enrichHistoryItems } from '../data/enrich'
import { collapseRelatedItems } from '../lib/related'
import type { HistoryItem } from '../types/history'

export function useEnrichedItems(items: HistoryItem[]): HistoryItem[] {
  const [enriched, setEnriched] = useState(items)

  useEffect(() => {
    setEnriched(items)
    if (!items.length) return
    const controller = new AbortController()
    void enrichHistoryItems(items, controller.signal).then((next) => {
      if (!controller.signal.aborted) setEnriched(collapseRelatedItems(next))
    })
    return () => controller.abort()
  }, [items])

  return enriched
}
