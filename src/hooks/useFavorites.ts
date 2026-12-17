import { useCallback, useSyncExternalStore } from 'react'
import { listFavorites, removeFavorite, toggleFavorite } from '../lib/favorites'
import type { HistoryItem } from '../types/history'

let listeners = new Set<() => void>()
let cached: HistoryItem[] = listFavorites()

function emit() {
  cached = listFavorites()
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

function getSnapshot() {
  return cached
}

function getServerSnapshot(): HistoryItem[] {
  return cached
}

export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const toggle = useCallback((item: HistoryItem) => {
    toggleFavorite(item)
    emit()
  }, [])

  const remove = useCallback((id: string) => {
    removeFavorite(id)
    emit()
  }, [])

  const has = useCallback(
    (id: string) => favorites.some((item) => item.id === id),
    [favorites],
  )

  return { favorites, toggle, remove, has }
}
